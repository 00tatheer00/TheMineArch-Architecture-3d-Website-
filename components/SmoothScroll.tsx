'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * One place for global motion:
 *  - Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync
 *  - IntersectionObserver reveals for [data-reveal] (pure CSS transitions, no per-frame JS)
 *  - Scrubbed parallax for [data-parallax]
 *  - Smooth in-page anchor links
 */
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | undefined;
    let tick: ((time: number) => void) | undefined;

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      tick = (time: number) => lenis!.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Reveal on enter — one observer for the whole page.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

    // Parallax (transform only → compositor friendly).
    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const amount = parseFloat(el.dataset.parallax || '0.15');
        gsap.fromTo(
          el,
          { yPercent: -amount * 100 },
          {
            yPercent: amount * 100,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });
    });

    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute('href')!;
      const target = id === '#' || id === '#top' ? 0 : document.querySelector(id);
      if (target === null) return;
      ev.preventDefault();
      // Close the mobile menu first (it pauses scrolling), then glide to the target.
      const menuOpen = document.documentElement.classList.contains('menu-open');
      window.dispatchEvent(new Event('ma:navigate'));
      const go = () => {
        if (lenis) lenis.scrollTo(target as HTMLElement | number, { duration: 1.4, force: true });
        else if (target === 0) window.scrollTo({ top: 0 });
        else (target as HTMLElement).scrollIntoView();
      };
      if (menuOpen) setTimeout(go, 80);
      else go();
    };
    document.addEventListener('click', onClick);

    // Fonts/images can shift layout after load — re-measure triggers once.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);

    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('load', refresh);
      io.disconnect();
      ctx.revert();
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      delete window.__lenis;
    };
  }, []);

  return null;
}
