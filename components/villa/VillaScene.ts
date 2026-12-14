import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { gsap } from 'gsap';
import type { Mode } from '@/lib/theme';

/* ==========================================================================
 * TheMineArch — "Residence 07", a photoreal real-time villa.
 *
 * Realism comes from:
 *  - image-based lighting from a real HDRI (CC0, Poly Haven) + one soft sun
 *  - PBR materials with procedural albedo/normal maps in world-scaled UVs
 *  - fresnel glass that shows the lit interior and reflects the sky
 *  - procedurally grown trees with alpha leaf cards and soft shadows
 *  - a lawn that dissolves into the page instead of a plinth
 *  - a real sunset: the sun drops and warms, then the house lights up
 *
 * Performance:
 *  - static geometry merged per material (a few dozen draw calls in total)
 *  - shadows re-render only while the sun moves
 *  - bloom only at night; render loop stops when the hero is off-screen
 *  - adaptive quality drops resolution/bloom if the first frames are slow
 * ======================================================================== */

export type HotspotScreen = { x: number; y: number; visible: boolean };

type Options = {
  mode: Mode;
  mobile: boolean;
  reduced: boolean;
  hotspots: THREE.Vector3Tuple[];
  onHotspots?: (pts: HotspotScreen[]) => void;
  onReady?: () => void;
  /** Offline stills only (?shot=…): fixed camera, sky gradient and haze. */
  still?: { pos: THREE.Vector3Tuple; target: THREE.Vector3Tuple; fov: number };
};

function skyTexture(top: string, mid: string, horizon: string) {
  const c = document.createElement('canvas');
  c.width = 2;
  c.height = 512;
  const g = c.getContext('2d')!;
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, top);
  grd.addColorStop(0.62, mid);
  grd.addColorStop(1, horizon);
  g.fillStyle = grd;
  g.fillRect(0, 0, 2, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const MODE_DURATION = 3.2; // seconds — keep in sync with --mode-dur in globals.css

const C = (hex: string) => new THREE.Color(hex);
const TEX = '/textures/';

/* ------------------------------------------------------------- geometry */

/** World-space box projection: textures keep their real size on every face. */
function boxProjectUV(g: THREE.BufferGeometry, size: number) {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const ax = Math.abs(nor.getX(i));
    const ay = Math.abs(nor.getY(i));
    const az = Math.abs(nor.getZ(i));
    let u: number, v: number;
    if (ay >= ax && ay >= az) [u, v] = [pos.getX(i), pos.getZ(i)];
    else if (ax >= az) [u, v] = [pos.getZ(i), pos.getY(i)];
    else [u, v] = [pos.getX(i), pos.getY(i)];
    uv[i * 2] = u / size;
    uv[i * 2 + 1] = v / size;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/** Collects geometry per material and merges it into one mesh per material. */
class Batch {
  private map = new Map<THREE.Material, THREE.BufferGeometry[]>();

  box(mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, opt: { ry?: number; r?: number } = {}) {
    const r = opt.r ?? 0;
    const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d);
    if (opt.ry) g.rotateY(opt.ry);
    g.translate(x, y, z);
    this.add(mat, g);
  }
  cyl(mat: THREE.Material, rt: number, rb: number, h: number, x: number, y: number, z: number, seg = 14) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.translate(x, y, z);
    this.add(mat, g);
  }
  add(mat: THREE.Material, g: THREE.BufferGeometry) {
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    for (const k of Object.keys(ng.attributes)) if (!['position', 'normal', 'uv'].includes(k)) ng.deleteAttribute(k);
    const list = this.map.get(mat) ?? [];
    list.push(ng);
    this.map.set(mat, list);
  }
  build(group: THREE.Group, opts: { noShadow?: THREE.Material[]; noReceive?: THREE.Material[] } = {}) {
    for (const [mat, list] of this.map) {
      const merged = mergeGeometries(list, false)!;
      list.forEach((g) => g.dispose());
      const s = (mat.userData.uv as number | undefined) ?? 0;
      if (s) boxProjectUV(merged, s);
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = !opts.noShadow?.includes(mat);
      mesh.receiveShadow = !opts.noReceive?.includes(mat);
      group.add(mesh);
    }
    this.map.clear();
    return group;
  }
}

/** Seeded RNG so every visit grows the same trees. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A eucalypt-like tree: tapered branches + clusters of alpha leaf cards. */
function growTree(seed: number, height: number, cards: number) {
  const R = rng(seed);
  const wood: THREE.BufferGeometry[] = [];
  const leaves: THREE.BufferGeometry[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const ends: THREE.Vector3[] = [];

  const branch = (from: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
    const to = from.clone().addScaledVector(dir, len);
    const g = new THREE.CylinderGeometry(rad * 0.62, rad, len, depth > 1 ? 7 : 5, 1, true);
    g.translate(0, len / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir));
    g.translate(from.x, from.y, from.z);
    wood.push(g);
    if (depth === 0) {
      ends.push(to);
      return;
    }
    const n = depth === 3 ? 3 : 2 + Math.floor(R() * 2);
    for (let i = 0; i < n; i++) {
      const yaw = (i / n) * Math.PI * 2 + R() * 1.2;
      const tilt = 0.35 + R() * 0.45;
      const d = new THREE.Vector3(Math.cos(yaw) * Math.sin(tilt), Math.cos(tilt), Math.sin(yaw) * Math.sin(tilt));
      d.lerp(dir, 0.35).normalize();
      const start = from.clone().lerp(to, 0.7 + R() * 0.3);
      branch(start, d, len * (0.62 + R() * 0.18), rad * 0.6, depth - 1);
    }
  };
  const lean = new THREE.Vector3((R() - 0.5) * 0.18, 1, (R() - 0.5) * 0.18).normalize();
  branch(new THREE.Vector3(0, 0, 0), lean, height * 0.42, height * 0.035, 3);

  // Canopy centre for soft, volumetric leaf shading.
  const centre = new THREE.Vector3();
  ends.forEach((e) => centre.add(e));
  centre.divideScalar(ends.length);
  centre.y -= height * 0.05;

  const per = Math.max(3, Math.round(cards / ends.length));
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const end of ends) {
    for (let i = 0; i < per; i++) {
      const s = height * (0.16 + R() * 0.08);
      const g = new THREE.PlaneGeometry(s, s);
      q.setFromEuler(e.set(R() * Math.PI, R() * Math.PI * 2, R() * Math.PI));
      g.applyQuaternion(q);
      const p = end.clone().add(new THREE.Vector3((R() - 0.5) * s * 1.6, (R() - 0.3) * s * 1.1, (R() - 0.5) * s * 1.6));
      g.translate(p.x, p.y, p.z);
      // Normals point away from the canopy centre (slightly upwards): reads as a soft volume.
      const n = p.clone().sub(centre).normalize().lerp(up, 0.25).normalize();
      const na = g.attributes.normal as THREE.BufferAttribute;
      for (let k = 0; k < na.count; k++) na.setXYZ(k, n.x, n.y, n.z);
      leaves.push(g);
    }
  }
  const w = mergeGeometries(wood.map((g) => g.toNonIndexed()), false)!;
  const l = mergeGeometries(leaves.map((g) => g.toNonIndexed()), false)!;
  wood.forEach((g) => g.dispose());
  leaves.forEach((g) => g.dispose());
  return { wood: w, leaves: l };
}

/** Blurred footprint "contact shadow" decal — grounds the building on every device. */
function contactShadowTexture(rects: [number, number, number, number][], extent: number) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const k = size / (extent * 2);
  g.filter = 'blur(10px)';
  g.fillStyle = 'rgba(0,0,0,0.55)';
  for (const [x0, z0, x1, z1] of rects) g.fillRect((x0 + extent) * k, (z0 + extent) * k, (x1 - x0) * k, (z1 - z0) * k);
  g.filter = 'blur(3px)';
  g.fillStyle = 'rgba(0,0,0,0.35)';
  for (const [x0, z0, x1, z1] of rects) g.fillRect((x0 + extent) * k + 2, (z0 + extent) * k + 2, (x1 - x0) * k - 4, (z1 - z0) * k - 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

/* ================================================================ scene */

export class VillaScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private composer?: EffectComposer;
  private bloom?: UnrealBloomPass;
  private opts: Options;
  private loader: THREE.LoadingManager;
  private tex: THREE.TextureLoader;
  private aniso: number;

  private sun!: THREE.DirectionalLight;
  private hemi!: THREE.HemisphereLight;
  private moon!: THREE.DirectionalLight;
  private interior: THREE.PointLight[] = [];
  private uplights: THREE.SpotLight[] = [];
  private poolLight!: THREE.PointLight;
  private stars!: THREE.Points;

  private mats = {} as Record<
    'glass' | 'water' | 'glow' | 'lamps' | 'downlights' | 'poolShell' | 'leaves' | 'screen',
    THREE.MeshStandardMaterial
  >;
  private glassUniform = { value: 0.2 };
  private fadeUniforms = { uRes: { value: new THREE.Vector2(1, 1) }, uFade: { value: new THREE.Vector4(0, 0, 0, 0) } };
  private windUniform = { value: 0 };
  private waterMaps: THREE.Texture[] = [];
  /** Every PBR material, with its own IBL strength (three ignores it when using scene.environment). */
  private pbrMats: THREE.MeshStandardMaterial[] = [];
  private envK = 1;

  private target = new THREE.Vector3(2.2, 2.4, -1.5);
  private orbit = { theta: 0.8, phi: 1.27, radius: 46, tTheta: 0.8, tPhi: 1.27 };
  private intro = { k: 0 };
  private mode = { t: 0 };
  private modeTween?: gsap.core.Tween;
  private dragging = false;
  private lastInteract = -10;
  private pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  private hotspots: THREE.Vector3[];
  private tmp = new THREE.Vector3();
  private clock = new THREE.Timer();
  private running = false;
  private wantRun = false;
  private loaded = false;
  private shadowDirty = true;
  private shadowFrame = 0;
  private lastSunK = -1;
  private readyFired = false;
  private perf = { frames: 0, total: 0, done: false };
  private elapsed = 0;
  private disposed = false;

  constructor(private canvas: HTMLCanvasElement, opts: Options) {
    this.opts = opts;
    this.hotspots = opts.hotspots.map((p) => new THREE.Vector3(...p));

    const r = (this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false,
    }));
    r.setPixelRatio(Math.min(window.devicePixelRatio, opts.mobile ? 1.6 : 1.75));
    r.setClearColor(0x000000, 0);
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.0;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.shadowMap.autoUpdate = false;
    this.aniso = Math.min(8, r.capabilities.getMaxAnisotropy());

    this.camera = new THREE.PerspectiveCamera(30, 1, 0.5, 400);

    this.loader = new THREE.LoadingManager(() => this.onLoaded());
    this.tex = new THREE.TextureLoader(this.loader);

    // Image-based lighting from a real sky (Poly Haven, CC0).
    new EXRLoader(this.loader).setDataType(THREE.FloatType).load('/hdri/day.exr', (hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      // White-balance the sky: partly desaturate and warm it, so shade isn't tinted blue/purple.
      const d = hdr.image.data as Float32Array;
      for (let i = 0; i < d.length; i += 4) {
        const l = d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
        d[i] = (d[i] * 0.55 + l * 0.45) * 1.06;
        d[i + 1] = (d[i + 1] * 0.55 + l * 0.45) * 1.0;
        d[i + 2] = (d[i + 2] * 0.55 + l * 0.45) * 0.88;
      }
      hdr.needsUpdate = true;
      const pmrem = new THREE.PMREMGenerator(r);
      const env = pmrem.fromEquirectangular(hdr).texture;
      this.scene.environment = env;
      // Assign per material so each keeps its own reflection strength.
      for (const m of this.pbrMats) {
        m.envMap = env;
        m.envMapRotation.copy(this.scene.environmentRotation);
        m.needsUpdate = true;
      }
      this.applyEnv();
      hdr.dispose();
      pmrem.dispose();
    });
    this.scene.environmentRotation.set(0, 2.15, 0);

    this.buildLights();
    this.buildSite();
    this.buildHouse();
    this.buildTrees();
    this.buildStars();

    if (opts.still) {
      this.camera.fov = opts.still.fov;
      this.scene.fog = new THREE.Fog(0xdfe3e2, 55, 150);
    }

    this.mode.t = opts.mode === 'night' ? 1 : 0;
    this.applyMode(this.mode.t);
    this.resize();
    this.bindEvents();
  }

  /* -------------------------------------------------------------- textures */
  private map(name: string, srgb = true, repeat = 1) {
    const t = this.tex.load(TEX + name + '.webp');
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = this.aniso;
    t.repeat.set(repeat, repeat);
    return t;
  }

  /** `spec` < 1 damps reflections (a stand-in for specular occlusion) without darkening the surface. */
  private pbr(params: THREE.MeshStandardMaterialParameters & { uv?: number; spec?: number }) {
    const { uv, spec, ...rest } = params;
    const m = spec !== undefined ? new THREE.MeshPhysicalMaterial({ ...rest, specularIntensity: spec }) : new THREE.MeshStandardMaterial(rest);
    if (uv) m.userData.uv = uv;
    m.userData.env = rest.envMapIntensity ?? 1;
    this.pbrMats.push(m);
    return m;
  }

  /* ---------------------------------------------------------------- lights */
  private buildLights() {
    this.hemi = new THREE.HemisphereLight(0xf2f0ea, 0x4b5236, 0.2);
    this.scene.add(this.hemi);

    const s = (this.sun = new THREE.DirectionalLight(0xffffff, 3));
    s.castShadow = true;
    const size = this.opts.mobile ? 1024 : 2048;
    s.shadow.mapSize.set(size, size);
    const cam = s.shadow.camera;
    cam.left = -27;
    cam.right = 27;
    cam.top = 24;
    cam.bottom = -24;
    cam.near = 1;
    cam.far = 140;
    s.shadow.bias = -0.0003;
    s.shadow.normalBias = 0.035;
    s.shadow.radius = this.opts.mobile ? 3 : 5;
    s.shadow.blurSamples = 12;
    s.target.position.set(1, 0, -1);
    this.scene.add(s, s.target);

    this.moon = new THREE.DirectionalLight(0x8fa6dc, 0);
    this.moon.position.set(30, 34, 22);
    this.scene.add(this.moon);

    const warm = 0xffb46a;
    for (const p of [
      [-6, 2.6, -3.6],
      [-0.8, 2.6, -3.8],
      [-2, 5.9, -3.8],
      [6.5, 5.9, -3.8],
    ] as THREE.Vector3Tuple[]) {
      const l = new THREE.PointLight(warm, 0, 11, 1.8);
      l.position.set(...p);
      this.interior.push(l);
      this.scene.add(l);
    }
    this.poolLight = new THREE.PointLight(0x5fd2ea, 0, 10, 1.5);
    this.poolLight.position.set(7.5, -0.2, 2.8);
    this.scene.add(this.poolLight);

    // Garden uplights into the tree canopies (desktop only: lights cost per pixel).
    if (!this.opts.mobile) {
      for (const [x, z] of [
        [-12, -9.5],
        [13.5, -11.5],
        [20, -3.5],
      ]) {
        const sp = new THREE.SpotLight(0xffc98a, 0, 14, 0.62, 0.7, 1.6);
        sp.position.set(x + 0.8, 0.25, z + 0.8);
        sp.target.position.set(x, 7, z);
        this.uplights.push(sp);
        this.scene.add(sp, sp.target);
      }
    }
  }

  /* ------------------------------------------------------------------ site */
  private buildSite() {
    const o = this.opts;
    const lawn = this.pbr({
      map: this.map('grass', true, 1),
      normalMap: this.map('grass_n', false, 0.28),
      normalScale: new THREE.Vector2(0.6, 0.6),
      roughness: 0.96,
      color: C('#ffffff'),
    });
    // Lawn: two texture scales mixed (no visible tiling) + a soft edge that dissolves into the page.
    lawn.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.fadeUniforms);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWp;\nuniform vec2 uRes;\nuniform vec4 uFade;')
        .replace(
          '#include <map_fragment>',
          `vec4 g1 = texture2D(map, vWp.xz / 4.2);
           vec4 g2 = texture2D(map, vWp.xz / 17.0 + 0.37);
           vec4 g3 = texture2D(map, vWp.xz / 61.0 + 0.11);
           diffuseColor.rgb *= mix(g1.rgb, g2.rgb, 0.45) * (0.82 + g3.g * 0.45);`,
        )
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>')
        .replace(
          '#include <opaque_fragment>',
          `float edge = length((vWp.xz - vec2(1.5, -0.5)) * vec2(0.78, 1.0));
           diffuseColor.a *= 1.0 - smoothstep(${o.still ? '90.0, 120.0' : o.mobile ? '12.0, 25.0' : '18.0, 33.0'}, edge);
           vec2 sc = gl_FragCoord.xy / uRes;
           // Keep the headline area clean: fade from the left (wide) or bottom (portrait).
           if (uFade.y > uFade.x) diffuseColor.a *= smoothstep(uFade.x, uFade.y, sc.x);
           if (uFade.w > uFade.z) diffuseColor.a *= smoothstep(uFade.z, uFade.w, sc.y);
           #include <opaque_fragment>`,
        );
    };
    lawn.transparent = false;
    lawn.blending = THREE.CustomBlending;
    lawn.blendSrc = THREE.SrcAlphaFactor;
    lawn.blendDst = THREE.OneMinusSrcAlphaFactor;
    lawn.blendSrcAlpha = THREE.OneFactor;
    lawn.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
    // Lawn disc with a hole where the pool basin sits (shape y = -world z after rotation).
    const disc = new THREE.Shape();
    disc.absarc(0, 0, o.still ? 130 : 60, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.moveTo(1.0, -0.6);
    hole.lineTo(1.0, -5.0);
    hole.lineTo(14.0, -5.0);
    hole.lineTo(14.0, -0.6);
    hole.lineTo(1.0, -0.6);
    disc.holes.push(hole);
    const groundGeo = new THREE.ShapeGeometry(disc, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(groundGeo, lawn);
    ground.receiveShadow = true;
    ground.renderOrder = -2;
    this.scene.add(ground);

    // Contact-shadow decal under everything that touches the ground.
    const ext = 20;
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(ext * 2, ext * 2).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        alphaMap: contactShadowTexture(
          [
            [-9.6, -7.4, 3.3, -0.7],
            [-15.0, -10.3, -14.5, 4.2],
            [-14.8, -10.4, -6.0, -9.8],
            [0.6, 0.3, 14.4, 5.3],
            [-6.5, -12.5, 14.5, -10.0],
          ],
          ext,
        ),
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      }),
    );
    decal.position.set(0, 0.015, 0);
    decal.renderOrder = -1;
    this.scene.add(decal);

    const pavers = this.pbr({ map: this.map('pavers'), normalMap: this.map('pavers_n', false), roughness: 0.8, uv: 2.4 });
    const deck = this.pbr({ map: this.map('timber'), normalMap: this.map('timber_n', false), roughness: 0.86, color: C('#e6d6c4'), spec: 0.35, uv: 1.5 });
    const coping = this.pbr({ map: this.map('pavers'), roughness: 0.75, color: C('#f2ede4'), uv: 2.4 });
    const gravel = this.pbr({ map: this.map('gravel'), roughness: 1, uv: 1.4 });
    const concrete = this.pbr({ map: this.map('concrete'), normalMap: this.map('concrete_n', false), roughness: 0.92, uv: 1.2 });
    const hedge = this.pbr({ map: this.map('hedge'), normalMap: this.map('hedge_n', false), normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.9, uv: 1.6 });
    const metal = this.pbr({ color: C('#1c1d1f'), roughness: 0.42, metalness: 0.7 });
    const cushion = this.pbr({ color: C('#e6e0d5'), roughness: 0.95 });
    const teak = this.pbr({ map: this.map('timber'), roughness: 0.8, color: C('#b39279'), spec: 0.4, uv: 1.2 });
    const shell = (this.mats.poolShell = this.pbr({ color: C('#bfe2e6'), roughness: 0.35, emissive: C('#8fe9ff'), emissiveIntensity: 0 }));
    const water = (this.mats.water = this.pbr({
      color: C('#1d6f80'),
      roughness: 0.02,
      metalness: 0.0,
      normalMap: this.map('water_n', false, 1),
      normalScale: new THREE.Vector2(0.28, 0.28),
      transparent: true,
      opacity: 0.62,
      envMapIntensity: 1.4,
      depthWrite: false,
    }));
    const wm = water.normalMap!;
    wm.repeat.set(3.2, 1.1);
    this.waterMaps.push(wm);
    this.mats.lamps = this.pbr({ color: C('#e9e2d6'), roughness: 0.4, emissive: C('#ffd29a'), emissiveIntensity: 0 });

    const site = new Batch();
    // pool: basin, water, coping and a stone terrace around it
    site.box(shell, 12.8, 0.06, 4.2, 7.5, -1.2, 2.8);
    site.box(shell, 12.8, 1.3, 0.1, 7.5, -0.55, 0.65);
    site.box(shell, 12.8, 1.3, 0.1, 7.5, -0.55, 4.95);
    site.box(shell, 0.1, 1.3, 4.2, 1.05, -0.55, 2.8);
    site.box(shell, 0.1, 1.3, 4.2, 13.95, -0.55, 2.8);
    site.box(water, 12.8, 0.02, 4.2, 7.5, 0.06, 2.8);
    site.box(coping, 13.8, 0.12, 0.5, 7.5, 0.1, 0.35, { r: 0.03 });
    site.box(coping, 13.8, 0.12, 0.5, 7.5, 0.1, 5.25, { r: 0.03 });
    site.box(coping, 0.5, 0.12, 4.4, 0.85, 0.1, 2.8, { r: 0.03 });
    site.box(coping, 0.5, 0.12, 4.4, 14.15, 0.1, 2.8, { r: 0.03 });
    site.box(pavers, 14.4, 0.1, 2.6, 7.5, 0.05, 6.8);
    site.box(pavers, 3.4, 0.1, 4.8, 15.9, 0.05, 2.8);
    // timber deck off the living room
    site.box(deck, 10.2, 0.16, 5.0, -4.1, 0.08, 1.7);
    // stepping stones through the lawn
    for (let i = 0; i < 7; i++) site.box(pavers, 1.5, 0.08, 0.62, -3.6 + Math.sin(i * 1.3) * 0.45, 0.04, 5.2 + i * 1.0, { r: 0.02 });
    // gravel drive along the back
    site.box(gravel, 24, 0.04, 3.4, 1.5, 0.02, -12.4);
    // board-formed garden walls
    site.box(concrete, 0.4, 1.4, 14.5, -14.8, 0.7, -3.05);
    site.box(concrete, 8.8, 1.4, 0.4, -10.6, 0.7, -10.1);
    // clipped hedges
    site.box(hedge, 17, 1.5, 1.2, 5.5, 0.75, -10.2, { r: 0.35 });
    site.box(hedge, 1.2, 1.2, 8, 18.2, 0.6, -3.5, { r: 0.35 });
    site.box(hedge, 4.5, 0.7, 1.0, -11.6, 0.35, 5.8, { r: 0.3 });
    // outdoor furniture: lounge on the deck, loungers by the pool
    site.box(teak, 2.9, 0.3, 1.0, -6.0, 0.36, 2.3, { r: 0.04 });
    site.box(cushion, 2.8, 0.18, 0.9, -6.0, 0.6, 2.3, { r: 0.07 });
    site.box(cushion, 2.8, 0.5, 0.22, -6.0, 0.8, 1.9, { r: 0.08 });
    site.box(teak, 1.1, 0.34, 0.7, -5.9, 0.33, 3.6, { r: 0.03 });
    for (const x of [3.6, 5.2, 9.8, 11.4]) {
      site.box(teak, 0.72, 0.1, 1.95, x, 0.32, 6.9, { r: 0.02 });
      site.box(cushion, 0.66, 0.09, 1.35, x, 0.42, 7.2, { r: 0.04 });
      const back = new RoundedBoxGeometry(0.66, 0.09, 0.7, 2, 0.04);
      back.rotateX(-0.75);
      back.translate(x, 0.62, 6.2);
      site.add(cushion, back);
      site.box(metal, 0.04, 0.26, 0.04, x - 0.3, 0.18, 6.0);
      site.box(metal, 0.04, 0.26, 0.04, x + 0.3, 0.18, 6.0);
    }
    // parasol
    site.cyl(metal, 0.035, 0.035, 2.5, 7.5, 1.3, 7.4, 8);
    const canopy = new THREE.ConeGeometry(1.5, 0.45, 16, 1, true);
    canopy.translate(7.5, 2.55, 7.4);
    site.add(cushion, canopy);
    // garden bollards (lit at night)
    for (const [x, z] of [
      [-2.2, 5.8], [-5.0, 7.6], [-2.5, 9.6], [-5.2, 10.8], [0.6, 6.0], [16.2, 0.6], [16.2, 5.0], [-9.6, 0.4], [-9.6, 3.6],
    ]) {
      site.cyl(metal, 0.06, 0.06, 0.62, x, 0.31, z, 10);
      site.cyl(this.mats.lamps, 0.065, 0.065, 0.1, x, 0.58, z, 12);
    }
    this.scene.add(site.build(new THREE.Group(), { noShadow: [water, shell], noReceive: [water] }));
  }

  /* ----------------------------------------------------------------- house */
  private buildHouse() {
    const render = this.pbr({ color: C('#efebe4'), roughness: 0.9, envMapIntensity: 0.65, normalMap: this.map('concrete_n', false), normalScale: new THREE.Vector2(0.12, 0.12), uv: 2.2 });
    const concrete = this.pbr({ map: this.map('concrete'), normalMap: this.map('concrete_n', false), roughness: 0.92, spec: 0.5, uv: 1.2 });
    const timber = this.pbr({ map: this.map('timber'), normalMap: this.map('timber_n', false), roughness: 0.82, color: C('#f6e4cf'), spec: 0.3, uv: 1.5 });
    const soffit = this.pbr({ map: this.map('timber'), roughness: 0.85, color: C('#f3e2cf'), spec: 0.12, uv: 1.5 });
    const floor = this.pbr({ map: this.map('oakfloor'), roughness: 0.55, uv: 1.44 });
    const plaster = this.pbr({ color: C('#f1ece3'), roughness: 0.95 });
    const frame = this.pbr({ color: C('#232426'), roughness: 0.38, metalness: 0.75 });
    const linen = this.pbr({ color: C('#d9d1c3'), roughness: 1 });
    const charcoal = this.pbr({ color: C('#3b3a37'), roughness: 0.95 });
    const walnut = this.pbr({ map: this.map('timber'), color: C('#8a6a54'), roughness: 0.6, spec: 0.5, uv: 1.0 });
    const stone = this.pbr({ map: this.map('pavers'), color: C('#ece6dc'), roughness: 0.45, uv: 2.4 });
    const brass = this.pbr({ color: C('#b9925a'), roughness: 0.3, metalness: 1 });
    const art = this.pbr({ color: C('#7c4b33'), roughness: 0.9 });
    const plant = this.pbr({ map: this.map('hedge'), color: C('#9fb58a'), roughness: 0.9, uv: 0.8 });
    const roofGravel = this.pbr({ map: this.map('gravel'), color: C('#e8e2d8'), roughness: 1, envMapIntensity: 0.5, uv: 1.2 });
    const sheer = this.pbr({ color: C('#f4efe6'), roughness: 1, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });

    // Glass: transparent face-on (you see the interior), reflective at grazing angles (fresnel).
    const glass = (this.mats.glass = this.pbr({
      color: C('#0e1519'),
      roughness: 0.03,
      metalness: 0.0,
      transparent: true,
      envMapIntensity: 2.2,
      depthWrite: false,
    }));
    glass.onBeforeCompile = (sh) => {
      sh.uniforms.uMinA = this.glassUniform;
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uMinA;')
        .replace(
          '#include <opaque_fragment>',
          `float fres = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
           diffuseColor.a = mix(uMinA, 0.9, fres);
           #include <opaque_fragment>`,
        );
    };
    // Ceilings and lamp shades that glow at night.
    const glow = (this.mats.glow = this.pbr({ color: C('#f3ece1'), roughness: 0.9, emissive: C('#ffcf96'), emissiveIntensity: 0 }));
    const down = (this.mats.downlights = this.pbr({ color: C('#ffffff'), roughness: 0.4, emissive: C('#ffe2b8'), emissiveIntensity: 0 }));
    const screen = (this.mats.screen = this.pbr({ color: C('#0b0c0e'), roughness: 0.2, metalness: 0.2 }));

    const b = new Batch();
    /* ground floor — glass pavilion anchored by a board-formed wall */
    b.box(stone, 13.0, 0.4, 7.4, -3.1, 0.2, -3.95, { r: 0.02 });
    b.box(floor, 12.0, 0.02, 6.0, -3.0, 0.41, -4.0);
    b.box(concrete, 13.2, 3.2, 0.4, -3.1, 2.0, -7.45);
    b.box(concrete, 1.2, 3.2, 7.4, -9.2, 2.0, -3.95);
    b.box(concrete, 1.2, 1.6, 6.0, -9.2, 0.8, 4.0); // anchor wall runs out into the garden
    b.box(plaster, 0.3, 2.9, 5.6, 2.8, 1.85, -4.4); // service core
    b.box(glow, 11.6, 0.05, 6.0, -3.2, 3.38, -4.0); // lit ceiling
    // glazing + slim frames
    b.box(glass, 11.6, 2.96, 0.03, -3.2, 1.9, -1.05);
    b.box(glass, 0.03, 2.96, 5.9, 3.0, 1.9, -4.0);
    for (let i = 0; i <= 5; i++) b.box(frame, 0.06, 2.96, 0.1, -9.0 + i * 2.32, 1.9, -1.05);
    b.box(frame, 11.7, 0.07, 0.12, -3.2, 0.44, -1.05);
    b.box(frame, 11.7, 0.07, 0.12, -3.2, 3.36, -1.05);
    b.box(frame, 0.1, 2.96, 0.06, 3.0, 1.9, -1.05);
    // interior — living
    b.box(charcoal, 3.6, 0.02, 2.6, -5.6, 0.43, -3.0); // rug
    b.box(linen, 3.0, 0.4, 0.95, -5.6, 0.64, -3.9, { r: 0.08 }); // sofa
    b.box(linen, 3.0, 0.55, 0.22, -5.6, 0.95, -4.3, { r: 0.08 });
    b.box(linen, 0.95, 0.4, 1.7, -7.3, 0.64, -3.0, { r: 0.08 });
    b.box(walnut, 1.3, 0.3, 0.8, -5.4, 0.57, -2.6, { r: 0.03 }); // coffee table
    b.box(walnut, 3.6, 0.5, 0.45, -5.6, 0.66, -7.0); // media unit
    b.box(screen, 1.9, 1.05, 0.05, -5.6, 1.75, -7.2);
    b.box(art, 1.2, 1.5, 0.04, -1.2, 2.0, -7.22);
    // kitchen + dining
    b.box(stone, 3.0, 0.95, 1.0, 0.2, 0.9, -5.4, { r: 0.02 }); // island
    b.box(walnut, 5.0, 0.9, 0.62, -0.4, 0.88, -6.9); // back run
    b.box(walnut, 5.0, 0.8, 0.4, -0.4, 2.5, -7.05);
    b.box(walnut, 2.4, 0.05, 1.0, -1.9, 1.15, -2.6, { r: 0.02 }); // dining table
    for (const x of [-2.7, -1.9, -1.1]) {
      b.box(charcoal, 0.45, 0.06, 0.45, x, 0.88, -2.0, { r: 0.03 });
      b.box(charcoal, 0.45, 0.06, 0.45, x, 0.88, -3.2, { r: 0.03 });
    }
    b.box(walnut, 0.08, 0.72, 0.08, -2.9, 0.78, -2.6);
    b.box(walnut, 0.08, 0.72, 0.08, -0.9, 0.78, -2.6);
    for (const x of [-2.5, -1.3]) {
      b.cyl(brass, 0.006, 0.006, 1.3, x, 2.72, -2.6, 4);
      const shade = new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
      shade.translate(x, 1.9, -2.6);
      b.add(brass, shade);
    }
    // floating stair to the first floor
    for (let i = 0; i < 14; i++) b.box(walnut, 1.1, 0.07, 0.3, -7.9, 0.6 + i * 0.22, -6.6 + i * 0.27 * 0.6);
    // potted plants inside the glass
    for (const [x, z] of [[-8.2, -1.6], [2.2, -1.6]]) {
      b.cyl(charcoal, 0.28, 0.22, 0.5, x, 0.66, z);
      const leaves = new THREE.IcosahedronGeometry(0.55, 2);
      leaves.scale(1, 1.4, 1);
      leaves.translate(x, 1.5, z);
      b.add(plant, leaves);
    }

    /* first floor — the 18 m cantilever */
    b.box(render, 18.0, 0.45, 7.4, 2.0, 3.58, -4.0, { r: 0.03 });
    b.box(soffit, 17.9, 0.02, 7.3, 2.0, 3.345, -4.0); // timber soffit under the cantilever
    for (let x = -5.5; x <= 10; x += 1.8) b.box(down, 0.16, 0.012, 0.16, x, 3.335, -0.9); // soffit downlights
    b.box(render, 18.0, 3.2, 0.32, 2.0, 5.4, -7.54);
    b.box(render, 0.36, 3.2, 7.4, -6.82, 5.4, -4.0);
    b.box(floor, 17.4, 0.02, 6.8, 2.0, 3.82, -4.0);
    b.box(glow, 17.4, 0.05, 6.8, 2.0, 6.96, -4.0);
    b.box(glass, 17.5, 3.1, 0.03, 2.0, 5.4, -0.7);
    b.box(glass, 0.03, 3.1, 6.9, 10.96, 5.4, -4.0);
    for (let i = 0; i <= 6; i++) b.box(frame, 0.07, 3.1, 0.1, -6.6 + i * 2.93, 5.4, -0.7);
    b.box(frame, 17.6, 0.08, 0.12, 2.0, 3.86, -0.7);
    b.box(frame, 0.1, 3.1, 0.07, 10.96, 5.4, -0.7);
    // bedroom + study
    b.box(linen, 2.2, 0.45, 2.3, 7.4, 4.07, -5.4, { r: 0.08 });
    b.box(walnut, 2.6, 1.1, 0.12, 7.4, 4.4, -6.65);
    b.box(walnut, 3.2, 0.06, 0.8, 0.4, 4.6, -6.9);
    b.box(sheer, 3.0, 3.0, 0.02, 9.2, 5.35, -1.0); // sheer curtain
    b.box(sheer, 2.2, 3.0, 0.02, -5.4, 5.35, -1.0);
    // oak brise-soleil over two thirds of the facade
    for (let x = -6.5; x <= 4.4; x += 0.4) b.box(timber, 0.075, 3.25, 0.36, x, 5.42, -0.3);
    b.box(frame, 11.2, 0.06, 0.4, -1.05, 7.06, -0.3);
    b.box(frame, 11.2, 0.06, 0.4, -1.05, 3.78, -0.3);

    /* roof with a fine shadow-gap fascia */
    b.box(render, 18.8, 0.42, 8.1, 2.0, 7.25, -4.0, { r: 0.03 });
    b.box(frame, 18.6, 0.06, 7.9, 2.0, 7.0, -4.0);
    b.box(roofGravel, 18.4, 0.05, 7.7, 2.0, 7.48, -4.0);

    this.scene.add(b.build(new THREE.Group(), { noShadow: [glass, glow, down, sheer], noReceive: [glass] }));
  }

  /* ----------------------------------------------------------------- trees */
  private buildTrees() {
    const bark = this.pbr({ map: this.map('bark'), roughness: 0.95, color: C('#efe6da'), envMapIntensity: 0.4 });
    const leafMap = this.map('leaves');
    leafMap.wrapS = leafMap.wrapT = THREE.ClampToEdgeWrapping;
    const leaves = (this.mats.leaves = this.pbr({
      map: leafMap,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.92,
      envMapIntensity: 0.12,
      color: C('#e4e3b8'),
      emissive: C('#3d4a1c'),
      emissiveIntensity: 0.35, // a touch of light passing through the leaves
    }));
    // Gentle wind in the canopy.
    leaves.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = this.windUniform;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uWind;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           float sway = sin(uWind * 1.3 + position.x * 0.7 + position.z * 0.5) * 0.045 * position.y * 0.18;
           transformed.x += sway; transformed.z += sway * 0.6;`,
        );
    };
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafMap, alphaTest: 0.42 });

    const spots: [number, number, number][] = [
      [-12, -9.5, 8.4], [-16.5, -3.5, 7.6], [17.5, -10, 8.0], [13.5, -13.5, 7.2], [20, -3.5, 8.2],
      [-13.6, 2.5, 6.2], [22.5, 4.5, 6.8],
    ];
    const cards = this.opts.mobile ? 150 : 260;
    const wood: THREE.BufferGeometry[] = [];
    const leafGeo: THREE.BufferGeometry[] = [];
    spots.forEach(([x, z, h], i) => {
      const t = growTree(11 + i * 7, h, cards);
      const rot = new THREE.Matrix4().makeRotationY(i * 1.7).setPosition(x, 0, z);
      t.wood.applyMatrix4(rot);
      t.leaves.applyMatrix4(rot);
      wood.push(t.wood);
      leafGeo.push(t.leaves);
    });
    const w = new THREE.Mesh(mergeGeometries(wood, false)!, bark);
    const l = new THREE.Mesh(mergeGeometries(leafGeo, false)!, leaves);
    l.customDepthMaterial = depth;
    for (const m of [w, l]) {
      m.castShadow = true;
      m.receiveShadow = true;
      this.scene.add(m);
    }
  }

  private buildStars() {
    const n = 700;
    const pos = new Float32Array(n * 3);
    const R = rng(3);
    for (let i = 0; i < n; i++) {
      const u = R() * Math.PI * 2;
      const v = R() * 0.5 + 0.18;
      pos[i * 3] = Math.cos(u) * Math.cos(v) * 190;
      pos[i * 3 + 1] = Math.sin(v) * 190;
      pos[i * 3 + 2] = Math.sin(u) * Math.cos(v) * 190;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
    this.stars = new THREE.Points(g, m);
    this.scene.add(this.stars);
  }

  /* ------------------------------------------------------------ load/ready */
  private onLoaded() {
    if (this.disposed) return;
    this.loaded = true;
    if (!this.opts.reduced && !this.opts.still) this.playIntro();
    else this.intro.k = 1;
    this.warmUp();
    if (this.wantRun) this.setActive(true);
    else this.renderOnce();
  }

  /** Compile every shader (incl. night bloom) up front so the first switch never stalls. */
  private warmUp() {
    this.ensureComposer();
    this.renderer.compile(this.scene, this.camera);
    if (this.composer && this.bloom) {
      const s = this.bloom.strength;
      this.bloom.strength = 0.05;
      this.composer.render();
      this.bloom.strength = s;
    }
    this.shadowDirty = true;
  }

  private ensureComposer() {
    if (this.composer || this.perf.done && this.perf.total / Math.max(1, this.perf.frames) > 1 / 40) return;
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: this.opts.mobile ? 2 : 4 });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0, 0.55, 0.82);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.resize();
  }

  /* --------------------------------------------------------------- day/night */
  private static readonly K = {
    sunNoon: C('#fff0dc'),
    sunGold: C('#ffb36b'),
    sunLow: C('#ff7b3d'),
    hemiDay: C('#f2f0ea'),
    hemiNight: C('#1a2134'),
    gDay: C('#4b5236'),
    gNight: C('#0d0f12'),
    waterDay: C('#1d6f80'),
    waterNight: C('#0b3a46'),
    leafDay: C('#e4e3b8'),
    leafNight: C('#8a9488'),
  };

  private applyMode(t: number) {
    const lerp = THREE.MathUtils.lerp;
    const sm = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
    const K = VillaScene.K;

    // The sun sweeps down to the horizon, turning gold then amber, before night falls.
    const sunK = sm(0, 0.72, t);
    const el = lerp(0.78, 0.035, sunK);
    const az = lerp(3.5, 3.95, sunK);
    this.sun.position.set(Math.cos(az) * Math.cos(el) * 50 + 1, Math.sin(el) * 50, Math.sin(az) * Math.cos(el) * 50 - 1);
    if (sunK < 0.5) this.sun.color.lerpColors(K.sunNoon, K.sunGold, sunK * 2);
    else this.sun.color.lerpColors(K.sunGold, K.sunLow, (sunK - 0.5) * 2);
    this.sun.intensity = 4.4 * (1 - sm(0.45, 1, sunK));
    if (Math.abs(sunK - this.lastSunK) > 1e-4 && this.sun.intensity > 0.02) this.shadowDirty = true;
    this.lastSunK = sunK;

    const dusk = sm(0.12, 0.88, t);
    this.envK = lerp(0.62, 0.04, dusk);
    this.applyEnv();
    this.hemi.color.lerpColors(K.hemiDay, K.hemiNight, dusk);
    this.hemi.groundColor.lerpColors(K.gDay, K.gNight, dusk);
    this.hemi.intensity = lerp(0.2, 0.32, dusk);
    this.moon.intensity = lerp(0, 0.22, sm(0.45, 1, t));

    const lit = sm(0.32, 0.95, t);
    const m = this.mats;
    this.glassUniform.value = lerp(0.2, 0.05, lit);
    m.glow.emissiveIntensity = lerp(0, 2.4, lit);
    m.downlights.emissiveIntensity = lerp(0, 9, lit);
    m.lamps.emissiveIntensity = lerp(0, 7, lit);
    m.poolShell.emissiveIntensity = lerp(0, 1.15, lit);
    m.water.color.lerpColors(K.waterDay, K.waterNight, lit);
    m.water.opacity = lerp(0.62, 0.45, lit);
    m.leaves.color.lerpColors(K.leafDay, K.leafNight, dusk);
    m.leaves.emissiveIntensity = lerp(0.35, 0.03, dusk);
    for (const l of this.interior) l.intensity = lerp(0, 16, lit);
    for (const u of this.uplights) u.intensity = lerp(0, 60, lit);
    this.poolLight.intensity = lerp(0, 10, lit);
    (this.stars.material as THREE.PointsMaterial).opacity = sm(0.65, 1, t) * 0.8;
    this.renderer.toneMappingExposure = lerp(1.0, 1.1, dusk);
    if (this.bloom) this.bloom.strength = lerp(0, 0.55, lit);
    if (this.opts.still) {
      const night = t > 0.5;
      this.scene.background = night ? skyTexture('#05070d', '#0f1626', '#1d2232') : skyTexture('#7fa3c9', '#bccfdf', '#e9e6df');
      (this.scene.fog as THREE.Fog).color.set(night ? 0x141a28 : 0xdfe1dc);
    }
  }

  private applyEnv() {
    for (const m of this.pbrMats) m.envMapIntensity = m.userData.env * this.envK;
  }

  setMode(mode: Mode, animate = true) {
    const to = mode === 'night' ? 1 : 0;
    this.modeTween?.kill();
    // A colour/light change, not motion — so it animates even with reduced motion.
    if (!animate) {
      this.mode.t = to;
      this.applyMode(to);
      this.shadowDirty = true;
      this.renderOnce();
      return;
    }
    this.modeTween = gsap.to(this.mode, {
      t: to,
      duration: MODE_DURATION,
      ease: 'sine.inOut',
      onUpdate: () => {
        this.applyMode(this.mode.t);
        if (!this.running) this.renderOnce();
      },
      onComplete: () => (this.shadowDirty = true),
    });
  }

  /* ------------------------------------------------------------------ intro */
  private playIntro() {
    // A slow cinematic dolly in, as if arriving at the site.
    gsap.fromTo(this.intro, { k: 0 }, { k: 1, duration: 4.2, ease: 'power3.out', delay: 0.1 });
  }

  /* ----------------------------------------------------------------- events */
  private onDown = (e: PointerEvent) => {
    if (this.opts.mobile || e.pointerType === 'touch') return;
    this.dragging = true;
    this.canvas.setPointerCapture(e.pointerId);
    this.canvas.classList.add('is-grabbing');
  };
  private onUp = (e: PointerEvent) => {
    if (!this.dragging) return;
    this.dragging = false;
    this.lastInteract = this.elapsed;
    this.canvas.releasePointerCapture?.(e.pointerId);
    this.canvas.classList.remove('is-grabbing');
  };
  private onMove = (e: PointerEvent) => {
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    if (this.dragging) {
      this.orbit.tTheta -= e.movementX * 0.005;
      this.orbit.tPhi = THREE.MathUtils.clamp(this.orbit.tPhi - e.movementY * 0.0035, 0.95, 1.36);
      this.lastInteract = this.elapsed;
    }
  };
  private onResize = () => this.resize();

  private bindEvents() {
    this.canvas.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('pointermove', this.onMove, { passive: true });
    window.addEventListener('resize', this.onResize);
  }

  /* ------------------------------------------------------------------- loop */
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer?.setSize(w, h);
    this.bloom?.resolution.set(w / 2, h / 2);
    const aspect = w / h;
    this.camera.aspect = aspect;
    const vf = THREE.MathUtils.degToRad(this.camera.fov);
    const hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
    const portrait = aspect < 0.9;
    if (this.opts.still) {
      this.camera.clearViewOffset();
      this.camera.updateProjectionMatrix();
      this.renderer.getDrawingBufferSize(this.fadeUniforms.uRes.value);
      if (this.loaded) this.renderOnce();
      return;
    }
    const dW = (portrait ? 12.5 : 21) / Math.tan(hf / 2);
    const dH = 11.5 / Math.tan(vf / 2);
    this.orbit.radius = portrait ? dW : Math.max(dW, dH);
    if (aspect > 1.2) this.camera.setViewOffset(w, h, -w * 0.19, h * 0.11, w, h);
    else if (portrait) this.camera.setViewOffset(w, h, -w * 0.04, h * 0.12, w, h);
    else this.camera.setViewOffset(w, h, 0, h * 0.1, w, h);
    this.camera.updateProjectionMatrix();
    this.renderer.getDrawingBufferSize(this.fadeUniforms.uRes.value);
    this.fadeUniforms.uFade.value.set(
      aspect > 1.2 ? 0.2 : 0,
      aspect > 1.2 ? 0.5 : 0,
      portrait ? 0.3 : 0,
      portrait ? 0.52 : 0,
    );
    if (this.loaded) this.renderOnce();
  }

  setActive(active: boolean) {
    this.wantRun = active;
    if (!this.loaded) return;
    if (active && !this.running) {
      this.running = true;
      this.clock.reset();
      this.renderer.setAnimationLoop(this.tick);
    } else if (!active && this.running) {
      this.running = false;
      this.renderer.setAnimationLoop(null);
    }
  }

  private renderOnce() {
    if (!this.loaded) return;
    this.updateCamera(0);
    this.draw();
  }

  private updateCamera(dt: number) {
    const st = this.opts.still;
    if (st) {
      this.camera.position.set(...st.pos);
      this.camera.lookAt(...st.target);
      return;
    }
    const o = this.orbit;
    const ease = 1 - Math.pow(0.003, dt);
    if (!this.dragging && this.elapsed - this.lastInteract > 2.5 && !this.opts.reduced) {
      const base = 0.8 + Math.sin(this.elapsed * 0.09) * 0.15;
      o.tTheta += (base - o.tTheta) * Math.min(dt * 0.5, 1);
      o.tPhi += (1.27 - o.tPhi) * Math.min(dt * 0.5, 1);
    }
    o.theta += (o.tTheta - o.theta) * ease;
    o.phi += (o.tPhi - o.phi) * ease;
    this.pointer.sx += (this.pointer.x - this.pointer.sx) * ease * 0.5;
    this.pointer.sy += (this.pointer.y - this.pointer.sy) * ease * 0.5;

    const k = this.intro.k;
    const phi = THREE.MathUtils.lerp(o.phi - 0.22, o.phi - this.pointer.sy * 0.025, k);
    const theta = THREE.MathUtils.lerp(o.theta + 0.42, o.theta + this.pointer.sx * 0.035, k);
    const radius = THREE.MathUtils.lerp(o.radius * 1.32, o.radius, k);
    this.camera.position.set(
      this.target.x + radius * Math.sin(phi) * Math.sin(theta),
      this.target.y + radius * Math.cos(phi),
      this.target.z + radius * Math.sin(phi) * Math.cos(theta),
    );
    this.camera.lookAt(this.target);
  }

  private draw() {
    // While the sun moves, refresh shadows every other frame (halves the cost).
    if (this.shadowDirty && (!this.modeTween?.isActive() || this.shadowFrame++ % 2 === 0)) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowDirty = false;
    }
    if (this.composer && this.bloom && this.bloom.strength > 0.01) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  private tick = () => {
    this.clock.update();
    const raw = this.clock.getDelta();
    const dt = Math.min(raw, 0.1);
    this.elapsed += dt;

    const p = this.perf;
    if (!p.done) {
      p.frames++;
      p.total += raw;
      if (p.frames >= 90) {
        p.done = true;
        if (p.total / p.frames > 1 / 40) {
          // Too slow: drop to 1x resolution and turn bloom off.
          this.renderer.setPixelRatio(1);
          this.composer?.dispose();
          this.composer = undefined;
          this.bloom = undefined;
          this.resize();
        }
      }
    }

    for (const m of this.waterMaps) {
      m.offset.x += dt * 0.012;
      m.offset.y += dt * 0.007;
    }
    this.windUniform.value = this.opts.reduced ? 0 : this.elapsed;

    this.updateCamera(dt);
    this.draw();
    this.emitHotspots();

    if (!this.readyFired) {
      this.readyFired = true;
      this.opts.onReady?.();
    }
  };

  private emitHotspots() {
    const cb = this.opts.onHotspots;
    if (!cb) return;
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    cb(
      this.hotspots.map((p) => {
        this.tmp.copy(p).project(this.camera);
        return { x: (this.tmp.x * 0.5 + 0.5) * w, y: (-this.tmp.y * 0.5 + 0.5) * h, visible: this.tmp.z < 1 && this.intro.k > 0.92 };
      }),
    );
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.setActive(false);
    this.renderer.setAnimationLoop(null);
    this.modeTween?.kill();
    gsap.killTweensOf(this.intro);
    this.canvas.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('resize', this.onResize);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      const all = Array.isArray(mat) ? mat : mat ? [mat] : [];
      for (const x of all) {
        for (const v of Object.values(x)) if (v instanceof THREE.Texture) v.dispose();
        x.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
  }
}
