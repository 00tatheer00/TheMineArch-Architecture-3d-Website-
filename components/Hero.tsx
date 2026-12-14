'use client';

import { getImageProps } from 'next/image';
import { useEffect, useRef } from 'react';
import Villa3D from './villa/Villa3D';
import { setMode, subscribe } from '@/lib/theme';
import { Arrow, Moon, Sun } from './Icons';
import { site } from '@/lib/content';

/** Pre-rendered frame of the 3D scene: instant first paint, and the fallback where 3D won't run. */
function Poster({ mode }: { mode: 'day' | 'night' }) {
  const common = { alt: '', fill: true, sizes: '100vw', priority: mode === 'day' };
  const { props: { srcSet: mobile } } = getImageProps({ ...common, src: `/images/render-${mode}-mobile.jpg` });
  const { props: desk } = getImageProps({ ...common, src: `/images/render-${mode}.jpg` });
  return (
    <div className={`poster poster--${mode}`} aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 9/10)" srcSet={mobile} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img {...desk} />
      </picture>
    </div>
  );
}

const d = (s: number) => ({ '--d': `${s}s` }) as React.CSSProperties;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  // Warm "golden hour" wash while the render shifts between day and night.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    return subscribe(() => {
      const el = ref.current;
      if (!el) return;
      el.classList.remove('is-shifting');
      void el.offsetWidth;
      el.classList.add('is-shifting');
      clearTimeout(t);
      t = setTimeout(() => el.classList.remove('is-shifting'), 2700);
    });
  }, []);

  return (
    <section ref={ref} className="hero" id="top" aria-label="Residence 07 — interactive concept model">
      <Poster mode="day" />
      <Poster mode="night" />
      <Villa3D />
      <div className="hero__dusk" aria-hidden="true" />
      <div className="hero__fade" aria-hidden="true" />

      <div className="hero__ui wrap">
        <div className="hero__meta intro-in" style={d(0.3)}>
          <div>
            <span className="label"><i /> Residence 07 — Concept model</span>
            <strong>Mornington Peninsula, 2026</strong>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className="label">{site.coords}</span>
            <strong className="drag-hint">Drag to orbit · Tap the numbers</strong>
          </div>
        </div>

        <div className="hero__bottom">
          <div className="hero__title">
            <h1 className="display">
              <span className="intro-line"><span style={d(0.15)}>Spaces shaped</span></span>
              <span className="intro-line"><span style={d(0.27)}>by <em>light</em>,</span></span>
              <span className="intro-line"><span style={d(0.39)}>built to <em>last.</em></span></span>
            </h1>
            <div className="hero__sub intro-in" style={d(0.7)}>
              <p>
                Architecture and interiors by {site.founder} — since {site.founded}. Every project is studied in day and
                night renders before a single wall goes up.
              </p>
              <a href="#work" className="btn btn--line"><span>Explore our work</span><Arrow /></a>
            </div>
          </div>

          <div className="render-ctl intro-in" style={d(0.9)}>
            <div className="render-ctl__top">
              <span className="label">Render mode</span>
              <span className="render-ctl__time">
                <span className="when-day">14:00</span>
                <span className="when-night">21:30</span>
              </span>
            </div>
            <svg className="arc" viewBox="0 0 260 34" aria-hidden="true">
              <path d="M4 32 Q130 -18 256 32" />
              <circle r="5" className="arc__sun" />
            </svg>
            <div className="seg" role="group" aria-label="Render mode">
              <button onClick={() => setMode('day')}><Sun /> Day render</button>
              <button onClick={() => setMode('night')}><Moon /> Night render</button>
            </div>
            <div className="render-ctl__hint">
              <span>Sun study · 21 June</span>
              <span>Real-time 3D</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
