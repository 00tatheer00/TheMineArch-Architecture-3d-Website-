'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setMode } from '@/lib/theme';
import { prefersReduced } from '@/lib/motion';
import { Arrow, Moon, Sun } from './Icons';
import { Roll } from './Motion';
import { Scene, Sky } from './HeroScene';
import { site } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger);

const d = (s: number) => ({ '--d': `${s}s` }) as React.CSSProperties;

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const ctx = gsap.context(() => {
      // Scroll: layers slide at different speeds as the hero leaves.
      const st = { trigger: el, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.layer--back', { yPercent: 6, ease: 'none', scrollTrigger: st });
      gsap.to('.layer--house', { yPercent: 10, ease: 'none', scrollTrigger: st });
      gsap.to('.layer--front', { yPercent: 16, ease: 'none', scrollTrigger: st });
      gsap.to('.hero__ui', { yPercent: -12, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '80% top' } });
    }, el);

    // Pointer: gentle depth (fine pointers only).
    let off = () => {};
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const layers = (
        [['.sky .wheel', 6], ['.layer--back', 10], ['.layer--house', 18], ['.layer--front', 30]] as const
      ).flatMap(([sel, k]) =>
        [...el.querySelectorAll(sel)].map((n) => ({ x: gsap.quickTo(n, 'x', { duration: 1.2, ease: 'power3' }), k })),
      );
      const move = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        layers.forEach((l) => l.x(-nx * l.k));
      };
      el.addEventListener('pointermove', move);
      off = () => el.removeEventListener('pointermove', move);
    }
    return () => {
      off();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={root} className="hero" id="top" aria-label="TheMineArch — a villa by day and by night">
      <Sky />
      <Scene v="d" />
      <Scene v="n" />
      <div className="hero__fade" aria-hidden="true" />

      <div className="hero__ui wrap">
        <div className="hero__meta intro-in" style={d(0.3)}>
          <span className="label"><i /> Architecture &amp; Interiors — Est. {site.founded}</span>
          <span className="label hero__coords">{site.coords}</span>
        </div>

        <div className="hero__title">
          <h1 className="display">
            <span className="intro-line"><span style={d(0.15)}>Spaces shaped</span></span>
            <span className="intro-line"><span style={d(0.27)}>by <em>light</em>,</span></span>
            <span className="intro-line"><span style={d(0.39)}>built to <em>last.</em></span></span>
          </h1>
          <div className="hero__sub intro-in" style={d(0.7)}>
            <p>Architecture and interiors by {site.founder}, since {site.founded}.</p>
            <a href="#work" className="btn btn--line" data-magnetic><Roll>Explore our work</Roll><Arrow /></a>
          </div>
        </div>

        <div className="render-ctl intro-in" style={d(0.9)}>
          <div className="render-ctl__top">
            <span className="label">See it by</span>
            <span className="render-ctl__time">
              <span className="when-day">14:00</span>
              <span className="when-night">21:30</span>
            </span>
          </div>
          <div className="seg" role="group" aria-label="Day or night">
            <button onClick={() => setMode('day')}><Sun /> Day</button>
            <button onClick={() => setMode('night')}><Moon /> Night</button>
          </div>
        </div>
      </div>
    </section>
  );
}
