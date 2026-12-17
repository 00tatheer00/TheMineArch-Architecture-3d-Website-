'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Lenis smooth scroll on GSAP's ticker, plus per-page reveals, parallax and anchor links. */
export default function SmoothScroll() {
  const path = usePathname();

  // Smooth scroll + anchor links: once for the whole app.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | undefined;
    let tick: ((t: number) => void) | undefined;
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.095, smoothWheel: true });
      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      tick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const onClick = (ev: MouseEvent) => {
      if (ev.defaultPrevented) return;
      const a = (ev.target as HTMLElement).closest('a[href^="#"], a[href^="/#"]') as HTMLAnchorElement | null;
      if (!a) return;
      let id = a.getAttribute('href')!;
      if (id.startsWith('/')) {
        if (window.location.pathname !== '/') return;
        id = id.slice(1);
      }
      const target = id === '#' || id === '#top' ? 0 : document.querySelector<HTMLElement>(id);
      if (target === null) return;
      ev.preventDefault();
      const menuOpen = document.documentElement.classList.contains('menu-open');
      window.dispatchEvent(new Event('ma:navigate'));
      const go = () => {
        if (lenis) lenis.scrollTo(target, { duration: 1.5, force: true });
        else if (target === 0) window.scrollTo({ top: 0 });
        else target.scrollIntoView();
      };
      if (menuOpen) setTimeout(go, 80);
      else go();
    };
    document.addEventListener('click', onClick);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('load', refresh);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      delete window.__lenis;
    };
  }, []);

  // Reveals and parallax: re-scanned on every page.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.remove('menu-open');
    window.__lenis?.start();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
    );
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));

    const ctx = gsap.context(() => {});
    const idle = (cb: () => void) => {
      const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
      if (w.requestIdleCallback) w.requestIdleCallback(cb, { timeout: 1500 });
      else setTimeout(cb, 200);
    };
    if (!reduce)
      idle(() =>
        ctx.add(() => {
          gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
            const amt = parseFloat(el.dataset.parallax || '0.1');
            gsap.fromTo(el, { yPercent: -amt * 100 }, {
              yPercent: amt * 100,
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            });
          });
          ScrollTrigger.refresh();
        }),
      );
    return () => {
      io.disconnect();
      ctx.revert();
    };
  }, [path]);

  return null;
}
