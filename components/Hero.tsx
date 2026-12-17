'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setMode } from '@/lib/theme';
import { prefersReduced } from '@/lib/motion';
import { Arrow, Moon, Sun } from './Icons';
import { Roll } from './Motion';
import { hero, site } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger);

const d = (s: number) => ({ '--d': `${s}s` }) as React.CSSProperties;

/**
 * Hero: one real render of the house in three states, stacked —
 * day, "blue hour" (the night render with its lights still off) and night.
 * Day → night fades the sky down first, then the lights come on; it is all opacity (GPU-composited).
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    document.documentElement.classList.add('has-hero');
    if (prefersReduced()) return () => document.documentElement.classList.remove('has-hero');

    const ctx = gsap.context(() => {
      const st = { trigger: el, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.photo__par', { yPercent: 12, scale: 1.08, ease: 'none', scrollTrigger: st });
      gsap.to('.hero__ui', { yPercent: -10, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '75% top' } });
    }, el);

    let off = () => {};
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const tilt = el.querySelector('.photo__tilt');
      const x = gsap.quickTo(tilt, 'x', { duration: 1.4, ease: 'power3' });
      const y = gsap.quickTo(tilt, 'y', { duration: 1.4, ease: 'power3' });
      const move = (e: PointerEvent) => {
        x((0.5 - e.clientX / window.innerWidth) * 28);
        y((0.5 - e.clientY / window.innerHeight) * 16);
      };
      el.addEventListener('pointermove', move);
      off = () => el.removeEventListener('pointermove', move);
    }
    return () => {
      off();
      ctx.revert();
      document.documentElement.classList.remove('has-hero');
    };
  }, []);

  return (
    <section ref={root} className="hero" id="top" aria-label={`${hero.title} — by day and by night`}>
      <div className="photo" aria-hidden="true">
        <div className="photo__par">
          <div className="photo__tilt">
            <div className="photo__zoom">
              <Image className="photo__img photo__img--day" src={hero.day} alt="" fill priority quality={72} sizes="(max-aspect-ratio: 1/1) 170vh, 106vw" />
              <Image className="photo__img photo__img--dusk" src={hero.dusk} alt="" fill loading="eager" fetchPriority="low" quality={72} sizes="(max-aspect-ratio: 1/1) 170vh, 106vw" />
              <Image className="photo__img photo__img--night" src={hero.night} alt="" fill loading="eager" fetchPriority="low" quality={72} sizes="(max-aspect-ratio: 1/1) 170vh, 106vw" />
            </div>
          </div>
        </div>
        <div className="photo__glow" />
        <div className="photo__sweep" />
        <div className="photo__shade" />
      </div>

      <div className="hero__ui wrap">
        <div className="hero__meta intro-in" style={d(0.3)}>
          <span className="label"><i /> Architecture &amp; Interiors — Est. {site.founded}</span>
          <span className="label hero__coords">{hero.title} · {hero.place}</span>
        </div>

        <div className="hero__title">
          <h1 className="display">
            <span className="intro-line"><span style={d(0.15)}>Spaces shaped</span></span>
            <span className="intro-line"><span style={d(0.27)}>by <em>light</em>,</span></span>
            <span className="intro-line"><span style={d(0.39)}>built to <em>last.</em></span></span>
          </h1>
          <div className="hero__sub intro-in" style={d(0.7)}>
            <p>Architecture and interiors by {site.founder}, since {site.founded}.</p>
            <a href="#work" className="btn btn--light" data-magnetic><Roll>Explore our work</Roll><Arrow /></a>
          </div>
        </div>

        <div className="render-ctl intro-in" style={d(0.9)}>
          <div className="render-ctl__top">
            <span className="label">Render</span>
            <span className="render-ctl__time">
              <span className="when-day">14:00</span>
              <span className="when-night">21:30</span>
            </span>
          </div>
          <div className="seg" role="group" aria-label="Day or night render">
            <button onClick={() => setMode('day')}><Sun /> Day</button>
            <button onClick={() => setMode('night')}><Moon /> Night</button>
          </div>
        </div>
      </div>
      <div className="hero__scroll intro-in" style={d(1.1)} aria-hidden="true"><span /></div>
    </section>
  );
}
