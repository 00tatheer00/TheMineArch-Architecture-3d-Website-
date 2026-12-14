'use client';

import { useEffect, useRef } from 'react';

export default function Counter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = value > 1000 ? value - 40 : 0;
    el.textContent = from + suffix;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (now: number) => {
          const k = Math.min((now - t0) / 1900, 1);
          el.textContent = Math.round(from + (value - from) * (1 - Math.pow(1 - k, 4))) + suffix;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value, suffix]);
  return <span ref={ref}>{value + suffix}</span>;
}
