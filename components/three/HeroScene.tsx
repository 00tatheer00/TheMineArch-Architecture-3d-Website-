'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const GOLD = new THREE.Color('#e8a849');
const BG = new THREE.Color('#0b0b0b');

/* ---------------------------------------------------------------------------
 * Deterministic random so the skyline is identical on every visit.
 * ------------------------------------------------------------------------- */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------------------------------------------------------
 * City: every tower in a single instanced draw call.
 * Edges, windows, light sweep and fog are all computed in the fragment shader.
 * ------------------------------------------------------------------------- */
const cityVert = /* glsl */ `
  attribute vec2 aOffset;
  attribute vec4 aData; // width, height, delay, seed
  uniform float uTime;
  uniform float uStart;
  varying vec3 vLocal;
  varying vec3 vSize;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vSeed;

  void main() {
    float k = clamp((uTime - uStart - aData.z) / 1.8, 0.0, 1.0);
    float grow = 1.0 - pow(1.0 - k, 4.0);
    vec3 size = vec3(aData.x, aData.y * max(grow, 0.002), aData.x);
    vec3 p = position * size + vec3(aOffset.x, 0.0, aOffset.y);
    vLocal = position;
    vSize = size;
    vNormal = normal;
    vSeed = aData.w;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const cityFrag = /* glsl */ `
  uniform float uTime;
  uniform float uSweep;
  uniform vec3 uGold;
  uniform vec3 uBg;
  varying vec3 vLocal;
  varying vec3 vSize;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vSeed;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    // Distance (world units) to each pair of faces; the second-smallest is the distance to an edge.
    vec3 d = vec3(
      (0.5 - abs(vLocal.x)) * vSize.x,
      min(vLocal.y, 1.0 - vLocal.y) * vSize.y,
      (0.5 - abs(vLocal.z)) * vSize.z
    );
    float mn = min(d.x, min(d.y, d.z));
    float mx = max(d.x, max(d.y, d.z));
    float edgeDist = d.x + d.y + d.z - mn - mx;
    float aa = fwidth(edgeDist);
    float edge = 1.0 - smoothstep(0.010, 0.010 + aa * 1.5, edgeDist);

    // Body: near-black with soft fake lighting.
    vec3 L = normalize(vec3(-0.5, 0.8, 0.35));
    float diff = max(dot(vNormal, L), 0.0);
    // (linear colour space)
    vec3 col = vec3(0.0046, 0.0043, 0.0040) + diff * 0.0075;
    col += vec3(0.004, 0.003, 0.002) * vLocal.y; // a touch warmer towards the top

    // Windows on side faces.
    float side = 1.0 - abs(vNormal.y);
    float u = abs(vNormal.x) > 0.5 ? vLocal.z * vSize.z : vLocal.x * vSize.x;
    vec2 cellUv = vec2(u * 2.6, vWorld.y * 1.9);
    vec2 cell = floor(cellUv);
    vec2 f = fract(cellUv);
    vec2 fw = fwidth(cellUv);
    float frame = smoothstep(0.26 - fw.x, 0.26 + fw.x, f.x) * smoothstep(0.74 + fw.x, 0.74 - fw.x, f.x)
                * smoothstep(0.30 - fw.y, 0.30 + fw.y, f.y) * smoothstep(0.70 + fw.y, 0.70 - fw.y, f.y);
    float r = hash(cell + vSeed * 97.0 + vNormal.xz * 13.0);
    float lit = step(0.88, r) * frame * side * step(0.5, vWorld.y);
    float flicker = 0.75 + 0.25 * sin(uTime * (0.6 + r * 2.0) + r * 40.0);
    col += uGold * lit * 0.22 * flicker;
    // faint floor lines
    float fl = 1.0 - smoothstep(0.0, fwidth(cellUv.y) * 1.2, abs(f.y - 0.06));
    col += uGold * fl * side * 0.006;

    // Gold edges + a scanning light sweep that travels up the towers.
    float sweep = exp(-pow((vWorld.y - uSweep) * 1.6, 2.0));
    float topBoost = smoothstep(0.0, 9.0, vWorld.y);
    col += uGold * edge * (0.16 + topBoost * 0.34 + sweep * 1.1);
    col += uGold * sweep * 0.012 * side;

    // Distance fog into the page background.
    float dist = length(vWorld - cameraPosition);
    float fog = smoothstep(24.0, 58.0, dist);
    col = mix(col, uBg, fog);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function City({ mobile, uniforms }: { mobile: boolean; uniforms: Record<string, THREE.IUniform> }) {
  const geometry = useMemo(() => {
    const rand = mulberry32(2007);
    const n = mobile ? 13 : 19;
    const spacing = 1.3;
    const radius = (n / 2) * spacing;
    const offsets: number[] = [];
    const data: number[] = [];

    for (let ix = 0; ix < n; ix++) {
      for (let iz = 0; iz < n; iz++) {
        const x = (ix - (n - 1) / 2) * spacing;
        const z = (iz - (n - 1) / 2) * spacing;
        const dist = Math.hypot(x, z) / radius;
        if (dist > 1 - rand() * 0.18) continue; // ragged circular site
        if (rand() < 0.12) continue; // plazas / streets
        const falloff = Math.pow(Math.max(0, 1 - dist), 1.7);
        let h = 0.3 + falloff * 7.5 + rand() * 1.4 * falloff;
        if (rand() < 0.06 && dist < 0.55) h += 3 + rand() * 3; // occasional landmark tower
        const w = 0.62 + rand() * 0.42;
        offsets.push(x + (rand() - 0.5) * 0.2, z + (rand() - 0.5) * 0.2);
        data.push(w, h, dist * 1.1 + rand() * 0.35, rand());
      }
    }

    const box = new THREE.BoxGeometry(1, 1, 1);
    box.translate(0, 0.5, 0);
    const g = new THREE.InstancedBufferGeometry();
    g.index = box.index;
    g.setAttribute('position', box.getAttribute('position'));
    g.setAttribute('normal', box.getAttribute('normal'));
    g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(new Float32Array(offsets), 2));
    g.setAttribute('aData', new THREE.InstancedBufferAttribute(new Float32Array(data), 4));
    g.instanceCount = data.length / 4;
    return g;
  }, [mobile]);

  const material = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: cityVert, fragmentShader: cityFrag, uniforms }),
    [uniforms],
  );
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  return (
    <mesh geometry={geometry} material={material} frustumCulled={false} />
  );
}

/* ---------------------------------------------------------------------------
 * Ground: blueprint grid that fades into the background.
 * ------------------------------------------------------------------------- */
const floorVert = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const floorFrag = /* glsl */ `
  uniform vec3 uGold;
  uniform vec3 uBg;
  uniform float uTime;
  varying vec3 vWorld;
  float gridLine(vec2 p, float scale) {
    vec2 g = abs(fract(p / scale - 0.5) - 0.5) / fwidth(p / scale);
    return 1.0 - min(min(g.x, g.y), 1.0);
  }
  void main() {
    vec2 p = vWorld.xz;
    float r = length(p);
    float minor = gridLine(p + 0.65, 1.3) * 0.025;
    float major = gridLine(p + 0.65, 6.5) * 0.06;
    float ring = (1.0 - smoothstep(0.0, 0.08, abs(r - mod(uTime * 2.2, 30.0)))) * 0.12 * (1.0 - smoothstep(6.0, 30.0, r));
    float fade = 1.0 - smoothstep(4.0, 26.0, r);
    vec3 col = uBg + uGold * (minor + major + ring) * fade;
    col += uGold * 0.012 * (1.0 - smoothstep(0.0, 13.0, r)); // warm pool under the city
    float dist = length(vWorld - cameraPosition);
    col = mix(col, uBg, smoothstep(26.0, 60.0, dist));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function Ground({ uniforms }: { uniforms: Record<string, THREE.IUniform> }) {
  const material = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: floorVert, fragmentShader: floorFrag, uniforms }),
    [uniforms],
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.001} material={material}>
      <planeGeometry args={[140, 140]} />
    </mesh>
  );
}

/* ---------------------------------------------------------------------------
 * Floating gold dust (GPU-animated points).
 * ------------------------------------------------------------------------- */
const dustVert = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.15 + aSeed * 0.35), 16.0);
    p.x += sin(uTime * 0.3 + aSeed * 20.0) * 0.4;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.2 + aSeed * 2.6) * uPixelRatio * (18.0 / -mv.z);
    vAlpha = smoothstep(0.0, 2.0, p.y) * (1.0 - smoothstep(11.0, 16.0, p.y)) * (0.35 + aSeed * 0.65);
  }
`;
const dustFrag = /* glsl */ `
  uniform vec3 uGold;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    gl_FragColor = vec4(uGold, a);
  }
`;

function Dust({ count, uniforms }: { count: number; uniforms: Record<string, THREE.IUniform> }) {
  const geometry = useMemo(() => {
    const rand = mulberry32(42);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 34;
      pos[i * 3 + 1] = rand() * 16;
      pos[i * 3 + 2] = (rand() - 0.5) * 34;
      seed[i] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: dustVert,
        fragmentShader: dustFrag,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms],
  );
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

/* ---------------------------------------------------------------------------
 * Rig: camera choreography, mouse parallax, scroll response, adaptive quality.
 * ------------------------------------------------------------------------- */
function Rig({
  mobile,
  reduced,
  children,
  uniforms,
}: {
  mobile: boolean;
  reduced: boolean;
  children: React.ReactNode;
  uniforms: Record<string, THREE.IUniform>;
}) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const perf = useRef({ frames: 0, total: 0, done: false });
  const clock = useRef(0);
  const { camera, size, setDpr } = useThree();

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame((_, rawDelta) => {
    // Own clock: clamp big gaps (tab switch, hero off-screen) so motion never jumps.
    const delta = Math.min(rawDelta, 0.1);
    clock.current += delta;
    const t = reduced ? 30 : clock.current;
    uniforms.uTime.value = t;
    uniforms.uSweep.value = ((t * 1.6) % 20) - 3;

    // Adaptive quality: if the first ~90 frames are slow, drop to 1x pixel ratio.
    const p = perf.current;
    if (!p.done && !reduced) {
      p.frames++;
      p.total += rawDelta;
      if (p.frames >= 90) {
        p.done = true;
        if (p.total / p.frames > 1 / 45) setDpr(1);
      }
    }

    const ptr = pointer.current;
    const ease = 1 - Math.pow(0.04, delta);
    ptr.sx += (ptr.x - ptr.sx) * ease;
    ptr.sy += (ptr.y - ptr.sy) * ease;

    const scroll = Math.min(window.scrollY / window.innerHeight, 1.4);
    const wide = size.width / size.height > 1.15;

    if (group.current) {
      group.current.rotation.y = (reduced ? 0.6 : t * 0.045) + ptr.sx * 0.18;
      group.current.position.x = wide ? 9 : 0;
    }

    // Intro dolly: start low & close, settle into the hero framing.
    const intro = reduced ? 1 : 1 - Math.pow(1 - Math.min(t / 4.5, 1), 3);
    const baseZ = mobile ? 40 : 33;
    camera.position.set(
      ptr.sx * 1.2,
      THREE.MathUtils.lerp(2.0, 9.0, intro) - ptr.sy * 1.2 + scroll * 8,
      THREE.MathUtils.lerp(baseZ + 8, baseZ, intro) - scroll * 3,
    );
    camera.lookAt(wide ? 2.5 : 0, THREE.MathUtils.lerp(3.0, 4.4, intro) + scroll * 1.2, 0);
  });

  return <group ref={group}>{children}</group>;
}

export default function HeroScene({ active }: { active: boolean }) {
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const reduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skipPre = typeof document !== 'undefined' && document.documentElement.classList.contains('no-pre');

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uStart: { value: reduced ? -10 : skipPre ? 0.05 : Math.max(0.05, 1.25 - performance.now() / 1000) },
      uSweep: { value: 0 },
      uGold: { value: GOLD },
      uBg: { value: BG },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.75) },
    }),
    [reduced, skipPre],
  );

  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 1.75]}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
      camera={{ fov: 35, near: 0.1, far: 120, position: [0, 6, 30] }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false, depth: true }}
      onCreated={({ gl }) => gl.setClearColor(BG)}
      aria-hidden="true"
    >
      <Rig mobile={mobile} reduced={reduced} uniforms={uniforms}>
        <City mobile={mobile} uniforms={uniforms} />
        <Ground uniforms={uniforms} />
      </Rig>
      <Dust count={mobile ? 220 : 520} uniforms={uniforms} />
    </Canvas>
  );
}
