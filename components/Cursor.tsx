'use client';

import { useEffect, useRef } from 'react';

/** Lightweight custom cursor for precise pointers only. Transform-only, one rAF loop that idles when still. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('has-cursor');

    let mx = -100, my = -100, rx = -100, ry = -100;
    let raf = 0;
    let running = false;

    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.current!.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (Math.abs(mx - rx) + Math.abs(my - ry) > 0.1) raf = requestAnimationFrame(loop);
      else running = false;
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      dot.current!.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (rx < -50) {
        rx = mx;
        ry = my;
        dot.current!.style.opacity = '1';
        ring.current!.style.opacity = '1';
      }
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const labelled = t.closest<HTMLElement>('[data-cursor]');
      const link = t.closest('a, button, input, textarea, select, label');
      const r = ring.current!;
      r.classList.toggle('is-label', !!labelled);
      r.classList.toggle('is-link', !labelled && !!link);
      label.current!.textContent = labelled?.dataset.cursor ?? '';
    };

    const onLeave = () => {
      dot.current!.style.opacity = '0';
      ring.current!.style.opacity = '0';
    };
    const onEnter = () => {
      dot.current!.style.opacity = '1';
      ring.current!.style.opacity = '1';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('pointerenter', onEnter);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true">
        <span ref={label} />
      </div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
