'use client';

import { useEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Writes scroll progress (0→1) through `el` into a CSS variable on it.
 * One style write per frame — all the drawing/line effects key off this.
 */
export function useScrollVar(
  ref: RefObject<HTMLElement | SVGElement | null>,
  { start = 'top 85%', end = 'bottom 40%', name = '--p', trigger }: { start?: string; end?: string; name?: string; trigger?: RefObject<HTMLElement | null> } = {},
) {
  useEffect(() => {
    const el = ref.current as HTMLElement | null;
    if (!el) return;
    if (prefersReduced()) {
      el.style.setProperty(name, '1');
      return;
    }
    el.style.setProperty(name, '0');
    const st = ScrollTrigger.create({
      trigger: trigger?.current ?? el,
      start,
      end,
      onUpdate: (self) => el.style.setProperty(name, self.progress.toFixed(4)),
    });
    return () => st.kill();
  }, [ref, start, end, name, trigger]);
}

/** Adds `.is-in` once an element is on screen (for one-shot entrance animations). */
export function useInView(ref: RefObject<HTMLElement | null>, onIn?: () => void, margin = '0px 0px -15% 0px') {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add('is-in');
        onIn?.();
        io.disconnect();
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
