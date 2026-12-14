'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

// three.js is only downloaded after the page has loaded, so it never competes with first paint.
const HeroScene = dynamic(() => import('./three/HeroScene'), { ssr: false });

/**
 * Only run real-time 3D where it will be smooth: hardware-accelerated WebGL, no data-saver,
 * and not a very weak CPU. Everyone else gets a static, still-beautiful hero.
 */
function canRun3D() {
  try {
    const force = new URLSearchParams(location.search).get('3d');
    if (force === '1') return true; // ?3d=1 forces the 3D scene (testing)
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

export default function HeroCanvas() {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'pending' | '3d' | 'static'>('pending');
  const [active, setActive] = useState(true);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const decide = () => setMode(canRun3D() ? '3d' : 'static');
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const schedule = () => (w.requestIdleCallback ? w.requestIdleCallback(decide, { timeout: 800 }) : setTimeout(decide, 150));
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    // Stop rendering entirely when the hero is off-screen.
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 });
    if (ref.current) io.observe(ref.current);
    return () => {
      io.disconnect();
      window.removeEventListener('load', schedule);
    };
  }, []);

  useEffect(() => {
    if (mode === 'pending') return;
    const id = setTimeout(() => setShown(true), 60);
    return () => clearTimeout(id);
  }, [mode]);

  return (
    <div ref={ref} className={`hero__canvas hero__canvas--${mode}${shown ? ' is-shown' : ''}`}>
      {mode === '3d' && <HeroScene active={active} />}
      {mode === 'static' && (
        <Image src="/images/hero-bg.jpg" alt="" fill sizes="100vw" className="hero__still" />
      )}
    </div>
  );
}
