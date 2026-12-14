import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { gsap } from 'gsap';
import type { Mode } from '@/lib/theme';

/* ==========================================================================
 * TheMineArch — "Residence 07" concept model.
 * A cantilevered villa on a presentation plinth, built procedurally.
 * Performance notes:
 *  - Static geometry is merged per material → a handful of draw calls.
 *  - One shadow-casting light; the shadow map re-renders only while things move.
 *  - Bloom (night render only) runs at half resolution on capable devices only.
 *  - The render loop stops entirely when the hero is off-screen.
 * ======================================================================== */

export type HotspotScreen = { x: number; y: number; visible: boolean };

type Options = {
  mode: Mode;
  mobile: boolean;
  reduced: boolean;
  hotspots: THREE.Vector3Tuple[];
  onHotspots?: (pts: HotspotScreen[]) => void;
  onReady?: () => void;
};

const C = (hex: string) => new THREE.Color(hex);
export const MODE_DURATION = 3.2; // seconds — keep in sync with --mode-dur in globals.css

/** Collects geometry per material and merges it into one mesh per material. */
class Batch {
  private map = new Map<THREE.Material, THREE.BufferGeometry[]>();
  box(mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    this.add(mat, g);
  }
  cyl(mat: THREE.Material, rt: number, rb: number, h: number, x: number, y: number, z: number, seg = 12) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.translate(x, y, z);
    this.add(mat, g);
  }
  add(mat: THREE.Material, g: THREE.BufferGeometry) {
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    const list = this.map.get(mat) ?? [];
    list.push(ng);
    this.map.set(mat, list);
  }
  build(group: THREE.Group, noShadow: THREE.Material[] = []) {
    for (const [mat, list] of this.map) {
      const merged = mergeGeometries(list, false)!;
      list.forEach((g) => g.dispose());
      const mesh = new THREE.Mesh(merged, mat);
      const casts = !noShadow.includes(mat);
      mesh.castShadow = casts;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    this.map.clear();
    return group;
  }
}

function waterNormalMap(size = 256) {
  const data = new Uint8Array(size * size * 4);
  const h = (x: number, y: number) =>
    Math.sin(x * 0.11 + y * 0.03) * 0.6 + Math.sin(x * 0.05 - y * 0.13) * 0.5 + Math.sin((x + y) * 0.21) * 0.25;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = h(x + 1, y) - h(x - 1, y);
      const dy = h(x, y + 1) - h(x, y - 1);
      const n = new THREE.Vector3(-dx, -dy, 2).normalize();
      const i = (y * size + x) * 4;
      data[i] = (n.x * 0.5 + 0.5) * 255;
      data[i + 1] = (n.y * 0.5 + 0.5) * 255;
      data[i + 2] = (n.z * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.2);
  tex.needsUpdate = true;
  return tex;
}

export class VillaScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private composer?: EffectComposer;
  private bloom?: UnrealBloomPass;
  private opts: Options;

  private sun!: THREE.DirectionalLight;
  private hemi!: THREE.HemisphereLight;
  private moon!: THREE.DirectionalLight;
  private interiorLights: THREE.PointLight[] = [];
  private poolLight!: THREE.PointLight;
  private stars!: THREE.Points;
  private water!: THREE.MeshStandardMaterial;
  private glass!: THREE.MeshStandardMaterial;
  private glow!: THREE.MeshStandardMaterial;
  private lamps!: THREE.MeshStandardMaterial;

  private ff = new THREE.Group(); // first floor (cantilever)
  private roof = new THREE.Group();
  private gf = new THREE.Group();
  private trees: THREE.Group[] = [];

  private target = new THREE.Vector3(1.5, 2.2, -1);
  private orbit = { theta: 0.74, phi: 1.12, radius: 46, tTheta: 0.74, tPhi: 1.12 };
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
  private shadowDirty = true;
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
    r.setPixelRatio(Math.min(window.devicePixelRatio, opts.mobile ? 1.5 : 1.75));
    r.setClearColor(0x000000, 0);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.shadowMap.autoUpdate = false;

    this.camera = new THREE.PerspectiveCamera(28, 1, 1, 400);

    const pmrem = new THREE.PMREMGenerator(r);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.buildLights();
    this.buildModel();
    this.buildStars();

    if (!opts.mobile && !opts.reduced) {
      this.composer = new EffectComposer(r);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0, 0.5, 0.86);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }

    this.mode.t = opts.mode === 'night' ? 1 : 0;
    this.applyMode(this.mode.t);
    this.resize();
    this.warmUp();
    this.bindEvents();
    this.playIntro();
  }

  /* ------------------------------------------------------------------ build */
  private buildLights() {
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xb9b2a5, 0.85);
    this.scene.add(this.hemi);

    const s = (this.sun = new THREE.DirectionalLight(0xffffff, 3));
    s.castShadow = true;
    const size = this.opts.mobile ? 1024 : 2048;
    s.shadow.mapSize.set(size, size);
    const cam = s.shadow.camera;
    cam.left = -22;
    cam.right = 22;
    cam.top = 22;
    cam.bottom = -22;
    cam.near = 1;
    cam.far = 120;
    s.shadow.bias = -0.0004;
    s.shadow.normalBias = 0.03;
    s.shadow.radius = 4;
    this.scene.add(s, s.target);

    // Moonlight: no shadows (cheap), fades in as the sun sets.
    this.moon = new THREE.DirectionalLight(0x9fb4e6, 0);
    this.moon.position.set(-26, 30, 18);
    this.scene.add(this.moon);

    const warm = 0xffb867;
    for (const p of [
      [-4, 2.4, -3.8],
      [2, 5.6, -4],
      [8, 5.6, -4],
    ] as THREE.Vector3Tuple[]) {
      const l = new THREE.PointLight(warm, 0, 14, 1.6);
      l.position.set(...p);
      this.interiorLights.push(l);
      this.scene.add(l);
    }
    this.poolLight = new THREE.PointLight(0x46c8e0, 0, 12, 1.4);
    this.poolLight.position.set(7.5, 0.9, 2.8);
    this.scene.add(this.poolLight);
  }

  private buildModel() {
    const std = (hex: string, rough = 0.9, extra: THREE.MeshStandardMaterialParameters = {}) =>
      new THREE.MeshStandardMaterial({ color: C(hex), roughness: rough, ...extra });

    const white = std('#ece8e1', 0.88);
    const concrete = std('#d3cec5', 0.95);
    const dark = std('#2a2a2b', 0.45, { metalness: 0.4 });
    const oak = std('#b88a5c', 0.72);
    const deck = std('#a57a52', 0.82);
    const stone = std('#d8d1c4', 0.9);
    const grass = std('#a9b08a', 1);
    const base = std('#1d1c1a', 0.55, { metalness: 0.1 });
    const fabric = std('#3a3936', 1);
    const cushion = std('#d9d1c3', 1);
    const hedge = std('#8f9878', 1, { flatShading: true });
    this.glass = std('#a8bcc5', 0.04, {
      metalness: 0.25,
      transparent: true,
      opacity: 0.34,
      envMapIntensity: 2.2,
      emissive: C('#ffb36a'),
      emissiveIntensity: 0,
      depthWrite: false,
    });
    this.glow = std('#f1e7d6', 0.8, { emissive: C('#ffcf94'), emissiveIntensity: 0 });
    this.lamps = std('#efe6d6', 0.5, { emissive: C('#ffd59a'), emissiveIntensity: 0 });
    this.water = std('#69a9b9', 0.06, {
      metalness: 0.15,
      normalMap: waterNormalMap(),
      normalScale: new THREE.Vector2(0.35, 0.35),
      emissive: C('#2fb7d3'),
      emissiveIntensity: 0,
      envMapIntensity: 1.6,
    });

    /* Site & landscape ------------------------------------------------------ */
    const site = new Batch();
    site.box(base, 32, 1.4, 24, 0, -0.7, 0);
    site.box(grass, 31.6, 0.1, 23.6, 0, 0.05, 0);
    // pool (flush infinity edge)
    site.box(stone, 13.6, 0.36, 5.0, 7.5, 0.18, 2.8);
    site.box(this.water, 12.8, 0.04, 4.2, 7.5, 0.37, 2.8);
    // timber deck in planks
    for (let i = 0; i < 13; i++) site.box(deck, 10, 0.16, 0.38, -4, 0.1, -0.6 + i * 0.42);
    // stone terrace + stepping-stone path
    site.box(stone, 6, 0.12, 2.2, 7.5, 0.1, 6.6);
    for (let i = 0; i < 6; i++) site.box(stone, 1.5, 0.06, 0.66, -3.6 + Math.sin(i * 1.3) * 0.5, 0.11, 5.4 + i * 1.05);
    // garden walls and hedges
    site.box(concrete, 0.35, 1.1, 14, -14.8, 0.6, -3);
    site.box(concrete, 9, 1.1, 0.35, -10.5, 0.6, -10.1);
    site.box(hedge, 18, 1.3, 1.1, 5, 0.7, -10.6);
    site.box(hedge, 1.1, 1.0, 7, 15.0, 0.55, -5);
    // outdoor furniture
    site.box(cushion, 2.6, 0.38, 0.95, -6.2, 0.4, 2.6);
    site.box(cushion, 0.95, 0.38, 1.9, -7.9, 0.4, 2.2);
    site.box(oak, 1.1, 0.32, 0.7, -5.9, 0.36, 3.9);
    for (const x of [4.2, 5.6, 9.4, 10.8]) {
      site.box(white, 0.72, 0.22, 1.9, x, 0.32, 6.6);
      const back = new THREE.BoxGeometry(0.72, 0.08, 0.7);
      back.rotateX(-0.6);
      back.translate(x, 0.55, 7.35);
      site.add(white, back);
    }
    // garden / path lamps
    for (const [x, z] of [
      [-2.2, 6], [-5.2, 7.4], [-2.4, 9.2], [-5, 10.4], [1.2, 6.4], [13.8, 2], [13.8, 4.2], [-9.4, 0.4],
    ]) {
      site.cyl(dark, 0.07, 0.07, 0.5, x, 0.35, z, 8);
      site.cyl(this.lamps, 0.1, 0.1, 0.14, x, 0.66, z, 10);
    }
    const siteGroup = site.build(new THREE.Group(), [this.water]);
    this.scene.add(siteGroup);

    /* Ground floor: glass pavilion ----------------------------------------- */
    const gf = new Batch();
    gf.box(stone, 13, 0.3, 7.2, -3, 0.25, -3.9);
    gf.box(oak, 11.6, 0.02, 5.6, -3, 0.41, -4);
    gf.box(concrete, 12.4, 3.0, 0.35, -3, 1.9, -6.85);
    gf.box(concrete, 1.2, 3.0, 6.2, -8.6, 1.9, -4);
    gf.box(this.glass, 10.6, 2.9, 0.05, -2.4, 1.85, -1.05);
    gf.box(this.glass, 0.05, 2.9, 5.6, 2.95, 1.85, -4);
    for (let i = 0; i < 5; i++) gf.box(dark, 0.07, 2.9, 0.09, -7.6 + i * 2.6, 1.85, -1.05);
    gf.box(dark, 0.09, 2.9, 0.09, 2.95, 1.85, -1.05);
    // interior: sofa, island, dining
    gf.box(fabric, 3.2, 0.42, 1.0, -4.6, 0.63, -3.0);
    gf.box(fabric, 3.2, 0.5, 0.25, -4.6, 1.0, -3.45);
    gf.box(white, 2.8, 0.92, 0.9, 0.2, 0.87, -5.2);
    gf.box(oak, 2.2, 0.06, 1.0, -0.6, 1.15, -2.6);
    gf.box(this.glow, 10.4, 0.04, 4.6, -3, 3.32, -4);
    this.scene.add(gf.build(this.gf, [this.glass, this.glow]));

    /* First floor: the 18 m cantilever -------------------------------------- */
    const ff = new Batch();
    ff.box(white, 18, 0.42, 7.2, 2, 3.56, -4);
    ff.box(white, 18, 3.1, 0.32, 2, 5.32, -7.44);
    ff.box(white, 0.36, 3.1, 7.2, -6.82, 5.32, -4);
    ff.box(this.glass, 17.5, 3.1, 0.05, 2, 5.32, -0.62);
    ff.box(this.glass, 0.05, 3.1, 6.6, 10.96, 5.32, -4);
    ff.box(dark, 0.1, 3.1, 0.1, 10.96, 5.32, -0.62);
    ff.box(oak, 17.4, 0.02, 6.6, 2, 3.78, -4);
    ff.box(fabric, 2.4, 0.5, 2.1, 7.2, 4.05, -4.6);
    ff.box(cushion, 2.4, 0.12, 2.1, 7.2, 4.36, -4.6);
    ff.box(oak, 3.4, 0.8, 0.5, 0.6, 4.2, -6.9);
    ff.box(this.glow, 16, 0.04, 5.6, 2, 6.84, -4.2);
    // oak brise-soleil over two thirds of the facade
    for (let x = -6.5; x <= 4.2; x += 0.42) ff.box(oak, 0.08, 3.1, 0.4, x, 5.32, -0.24);
    this.scene.add(ff.build(this.ff, [this.glass, this.glow]));

    const roof = new Batch();
    roof.box(white, 18.8, 0.4, 8.0, 2, 7.06, -4);
    roof.box(stone, 18.6, 0.06, 7.8, 2, 7.29, -4);
    this.scene.add(roof.build(this.roof));

    /* Model trees ----------------------------------------------------------- */
    const trunkMat = std('#6c5b4b', 0.95);
    const canopyA = std('#a8ae90', 1, { flatShading: true });
    const canopyB = std('#929b7c', 1, { flatShading: true });
    const trunkGeo = new THREE.CylinderGeometry(0.1, 0.16, 1, 7);
    trunkGeo.translate(0, 0.5, 0);
    const canopyGeo = new THREE.IcosahedronGeometry(1, 1);
    const spots: [number, number, number][] = [
      [-12, -7, 1.15], [-12.8, 1.5, 0.95], [-11.6, 8.4, 1.1], [13.4, -8, 1.2], [13.6, 7.8, 1.0],
      [-1.4, 9.6, 0.9], [4.5, 10.2, 0.8], [-8.6, 10.6, 0.85], [9.5, -9.2, 0.75],
    ];
    spots.forEach(([x, z, s], i) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.scale.set(s, 2.2 * s, s);
      const canopy = new THREE.Mesh(canopyGeo, i % 2 ? canopyA : canopyB);
      canopy.scale.set(1.7 * s, 2.0 * s, 1.7 * s);
      canopy.position.y = 3.3 * s;
      canopy.rotation.y = i;
      for (const m of [trunk, canopy]) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
      g.add(trunk, canopy);
      g.position.set(x, 0.1, z);
      this.trees.push(g);
      this.scene.add(g);
    });

    // Soft shadow of the plinth on the "table"
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      new THREE.ShadowMaterial({ opacity: 0.16, transparent: true }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.4;
    shadowPlane.receiveShadow = true;
    this.scene.add(shadowPlane);
  }

  private buildStars() {
    const n = 900;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * 0.45 + 0.12; // upper sky band
      const r = 180;
      pos[i * 3] = Math.cos(u) * Math.cos(v) * r;
      pos[i * 3 + 1] = Math.sin(v) * r;
      pos[i * 3 + 2] = Math.sin(u) * Math.cos(v) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
    this.stars = new THREE.Points(g, m);
    this.scene.add(this.stars);
  }

  /* --------------------------------------------------------------- day/night */
  private static readonly COL = {
    sunHigh: C('#fff7ee'),
    sunLow: C('#ff9e5c'),
    hemiDay: C('#ffffff'),
    hemiNight: C('#3a4a6e'),
    groundDay: C('#b9b2a5'),
    groundNight: C('#1a1c22'),
    waterDay: C('#69a9b9'),
    waterNight: C('#1f6d82'),
  };
  private lastSunT = -1;
  private shadowFrame = 0;

  private applyMode(t: number) {
    const lerp = THREE.MathUtils.lerp;
    const sm = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
    const K = VillaScene.COL;

    // The sun sets along an arc while cool moonlight fades in alongside it (no jumps).
    const sunK = sm(0, 0.68, t);
    const el = lerp(0.72, 0.02, sunK);
    const az = lerp(3.45, 4.0, sunK); // from the left, raking shadows towards the viewer
    this.sun.position.set(Math.cos(az) * Math.cos(el) * 40, Math.sin(el) * 40 + 2, Math.sin(az) * Math.cos(el) * 40);
    this.sun.color.lerpColors(K.sunHigh, K.sunLow, Math.pow(sunK, 1.4));
    this.sun.intensity = 3.0 * Math.pow(1 - sunK, 1.6);
    this.moon.intensity = 0.42 * sm(0.4, 1, t);
    // Shadows only need re-rendering while the (visible) sun is actually moving.
    if (Math.abs(sunK - this.lastSunT) > 1e-4 && this.sun.intensity > 0.02) this.shadowDirty = true;
    this.lastSunT = sunK;

    const dusk = sm(0.15, 0.9, t);
    this.hemi.color.lerpColors(K.hemiDay, K.hemiNight, dusk);
    this.hemi.groundColor.lerpColors(K.groundDay, K.groundNight, dusk);
    this.hemi.intensity = lerp(0.85, 0.16, sm(0.05, 0.9, t));
    this.scene.environmentIntensity = lerp(0.9, 0.1, sm(0.05, 0.9, t));

    const lit = sm(0.3, 0.95, t); // lights come on gradually at dusk
    this.glass.emissiveIntensity = lerp(0, 0.8, lit);
    this.glass.opacity = lerp(0.34, 0.8, lit);
    this.glow.emissiveIntensity = lerp(0, 2.3, lit);
    this.lamps.emissiveIntensity = lerp(0, 5, lit);
    this.water.emissiveIntensity = lerp(0, 0.75, lit);
    this.water.color.lerpColors(K.waterDay, K.waterNight, lit);
    for (const l of this.interiorLights) l.intensity = lerp(0, 14, lit);
    this.poolLight.intensity = lerp(0, 12, lit);
    (this.stars.material as THREE.PointsMaterial).opacity = sm(0.6, 1, t) * 0.85;
    this.renderer.toneMappingExposure = lerp(1.0, 1.08, t);
    if (this.bloom) this.bloom.strength = lerp(0, 0.6, lit);
  }

  setMode(mode: Mode, animate = true) {
    const to = mode === 'night' ? 1 : 0;
    this.modeTween?.kill();
    if (!animate || this.opts.reduced) {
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
      onUpdate: () => this.applyMode(this.mode.t),
      onComplete: () => (this.shadowDirty = true),
    });
  }

  /** Compile every shader (incl. night bloom) up front so the first switch never stalls. */
  private warmUp() {
    this.renderer.compile(this.scene, this.camera);
    if (this.composer && this.bloom) {
      const s = this.bloom.strength;
      this.bloom.strength = 0.05;
      this.composer.render();
      this.bloom.strength = s;
    }
    this.renderer.shadowMap.needsUpdate = true;
  }

  /* ------------------------------------------------------------------ intro */
  private playIntro() {
    const o = this.orbit;
    if (this.opts.reduced) {
      this.intro.k = 1;
      return;
    }
    // Start as a top-down plan drawing, then tilt into perspective while the building assembles.
    this.ff.position.y = 9;
    this.roof.position.y = 15;
    this.gf.scale.y = 0.001;
    this.trees.forEach((t) => t.scale.setScalar(0.001));
    const tl = gsap.timeline({ delay: 0.15, onUpdate: () => (this.shadowDirty = true) });
    tl.fromTo(this.intro, { k: 0 }, { k: 1, duration: 3.4, ease: 'power3.inOut' }, 0)
      .to(this.gf.scale, { y: 1, duration: 1.3, ease: 'power3.out' }, 0.5)
      .to(this.ff.position, { y: 0, duration: 1.6, ease: 'power4.out' }, 1.0)
      .to(this.roof.position, { y: 0, duration: 1.5, ease: 'power4.out' }, 1.35)
      .to(
        this.trees.map((t) => t.scale),
        { x: 1, y: 1, z: 1, duration: 1.1, ease: 'back.out(1.6)', stagger: 0.07 },
        1.4,
      );
    o.theta = o.tTheta;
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
      this.orbit.tTheta -= e.movementX * 0.0055;
      this.orbit.tPhi = THREE.MathUtils.clamp(this.orbit.tPhi - e.movementY * 0.004, 0.62, 1.38);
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
    // Frame ~38 m wide / ~22 m tall whatever the screen shape.
    const vf = THREE.MathUtils.degToRad(this.camera.fov);
    const hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
    const portrait = aspect < 0.9;
    const dW = (portrait ? 12.5 : 26.5) / Math.tan(hf / 2);
    const dH = 15.5 / Math.tan(vf / 2);
    this.orbit.radius = portrait ? dW : Math.max(dW, dH);
    // On wide screens push the model right, leaving room for the headline.
    if (aspect > 1.2) this.camera.setViewOffset(w, h, -w * 0.14, h * 0.035, w, h);
    else if (portrait) this.camera.setViewOffset(w, h, 0, h * 0.15, w, h);
    else this.camera.setViewOffset(w, h, 0, h * 0.1, w, h);
    this.camera.updateProjectionMatrix();
    this.renderOnce();
  }

  setActive(active: boolean) {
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
    this.updateCamera(0);
    this.draw();
  }

  private updateCamera(dt: number) {
    const o = this.orbit;
    const ease = 1 - Math.pow(0.0025, dt);
    // Idle: a slow, gentle sway so the model always feels alive.
    if (!this.dragging && this.elapsed - this.lastInteract > 2.5 && !this.opts.reduced) {
      const base = 0.74 + Math.sin(this.elapsed * 0.11) * 0.2;
      o.tTheta += (base - o.tTheta) * Math.min(dt * 0.6, 1);
      o.tPhi += (1.12 - o.tPhi) * Math.min(dt * 0.6, 1);
    }
    o.theta += (o.tTheta - o.theta) * ease;
    o.phi += (o.tPhi - o.phi) * ease;
    this.pointer.sx += (this.pointer.x - this.pointer.sx) * ease * 0.5;
    this.pointer.sy += (this.pointer.y - this.pointer.sy) * ease * 0.5;

    const k = this.intro.k;
    const phi = THREE.MathUtils.lerp(0.02, o.phi - this.pointer.sy * 0.03, k);
    const theta = THREE.MathUtils.lerp(o.theta - 0.9, o.theta + this.pointer.sx * 0.04, k);
    const radius = THREE.MathUtils.lerp(o.radius * 1.25, o.radius, k);
    this.camera.position.set(
      this.target.x + radius * Math.sin(phi) * Math.sin(theta),
      this.target.y + radius * Math.cos(phi),
      this.target.z + radius * Math.sin(phi) * Math.cos(theta),
    );
    this.camera.lookAt(this.target);
  }

  private draw() {
    // While the sun moves, refresh shadows every other frame (it moves slowly; halves the cost).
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

    // Adaptive quality: if the first ~100 frames are slow, drop resolution and bloom.
    const p = this.perf;
    if (!p.done) {
      p.frames++;
      p.total += raw;
      if (p.frames >= 100) {
        p.done = true;
        if (p.total / p.frames > 1 / 40) {
          this.renderer.setPixelRatio(1);
          this.composer = undefined;
          this.resize();
        }
      }
    }

    const off = this.water.normalMap!.offset;
    off.x += dt * 0.018;
    off.y += dt * 0.011;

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
    const out: HotspotScreen[] = this.hotspots.map((p) => {
      this.tmp.copy(p).project(this.camera);
      return {
        x: (this.tmp.x * 0.5 + 0.5) * w,
        y: (-this.tmp.y * 0.5 + 0.5) * h,
        visible: this.tmp.z < 1 && this.intro.k > 0.98,
      };
    });
    cb(out);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.setActive(false);
    this.modeTween?.kill();
    gsap.killTweensOf([this.intro, this.ff.position, this.roof.position, this.gf.scale, ...this.trees.map((t) => t.scale)]);
    this.canvas.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('resize', this.onResize);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    this.scene.environment?.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
  }
}
