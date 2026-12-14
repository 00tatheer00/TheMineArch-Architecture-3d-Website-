'use client';

import { useEffect, useRef, useState } from 'react';
import { getMode, subscribe } from '@/lib/theme';
import { hotspots } from '@/lib/content';
import type { VillaScene } from './VillaScene';

/** Real-time 3D only where it will be smooth; otherwise the pre-rendered day/night posters stay. */
function canRun3D() {
  try {
    const force = new URLSearchParams(location.search).get('3d');
    if (force === '1') return true;
    if (force === '0') return false;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (nav.connection?.saveData) return false;
    if ((nav.hardwareConcurrency ?? 8) < 4) return false;
    if ((nav.deviceMemory ?? 8) < 2) return false;
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

export default function Villa3D() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const spotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [live, setLive] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    let scene: VillaScene | undefined;
    let io: IntersectionObserver | undefined;
    let unsub: (() => void) | undefined;
    let cancelled = false;

    const start = async () => {
      if (cancelled || !canRun3D()) return;
      const { VillaScene } = await import('./VillaScene');
      if (cancelled || !canvas.current) return;
      const mobile = window.innerWidth < 820;
      // Offline still renders for the gallery (?3d=1&shot=pool) — never used by visitors.
      const shots: Record<string, { pos: [number, number, number]; target: [number, number, number]; fov: number }> = {
        pool: { pos: [21, 1.5, 12.5], target: [5.5, 3.4, -2.2], fov: 40 },
        garden: { pos: [-15.5, 1.65, 14], target: [-2, 2.6, -3], fov: 42 },
        aerial: { pos: [9, 44, 20], target: [1.5, 0, -1.5], fov: 34 },
        facade: { pos: [2, 3.9, 30], target: [2, 3.7, -2], fov: 32 },
      };
      const shot = shots[new URLSearchParams(location.search).get('shot') ?? ''];
      scene = new VillaScene(canvas.current, {
        mode: getMode(),
        mobile,
        reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        hotspots: shot ? [] : hotspots.map((h) => h.pos),
        still: shot,
        onReady: () => setLive(true),
        onHotspots: (pts) => {
          pts.forEach((p, i) => {
            const el = spotRefs.current[i];
            if (!el) return;
            el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
            el.classList.toggle('is-visible', p.visible);
            // Open the card towards the side with more room, so it never leaves the screen.
            el.classList.toggle('is-flip', p.x > window.innerWidth * 0.55);
          });
        },
      });
      unsub = subscribe((m) => scene?.setMode(m));
      io = new IntersectionObserver(([e]) => scene?.setActive(e.isIntersecting), { threshold: 0 });
      io.observe(wrap.current!);
    };

    // Load three.js only once the page itself has finished loading.
    const kick = () => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      if (w.requestIdleCallback) w.requestIdleCallback(() => void start(), { timeout: 700 });
      else setTimeout(() => void start(), 120);
    };
    if (document.readyState === 'complete') kick();
    else window.addEventListener('load', kick, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('load', kick);
      io?.disconnect();
      unsub?.();
      scene?.dispose();
    };
  }, []);

  return (
    <div ref={wrap} className={`villa${live ? ' is-live' : ''}`}>
      <canvas ref={canvas} className="villa__canvas" aria-label="Interactive 3D model of Residence 07" role="img" />
      {live && (
        <div className="villa__spots">
          {hotspots.map((h, i) => (
            <div key={h.title} ref={(el) => void (spotRefs.current[i] = el)} className={`spot${open === i ? ' is-open' : ''}`}>
              <button
                className="spot__dot"
                aria-expanded={open === i}
                aria-label={h.title}
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span>{i + 1}</span>
              </button>
              <div className="spot__card" role="dialog" aria-hidden={open !== i}>
                <strong>{h.title}</strong>
                <p>{h.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
