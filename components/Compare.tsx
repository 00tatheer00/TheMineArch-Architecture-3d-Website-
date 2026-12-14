'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useScrollVar } from '@/lib/motion';
import { Plan } from './Drawings';

/** Concept sketch (generated with Python) ↔ final render. Draggable, keyboard accessible. */
export default function Compare() {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  useScrollVar(sheet, { start: 'top 80%', end: 'center 40%', trigger: section });

  useEffect(() => {
    const el = box.current!;
    const set = (v: number) => {
      el.style.setProperty('--pos', `${v}%`);
      if (input.current) input.current.value = String(v);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // On first view, sweep across once so people discover it.
    const state = { v: 88 };
    set(88);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        gsap.timeline()
          .to(state, { v: 18, duration: 1.6, ease: 'power3.inOut', onUpdate: () => set(state.v) })
          .to(state, { v: 50, duration: 1.2, ease: 'power3.inOut', onUpdate: () => set(state.v) });
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={section} className="blueprint" id="process-compare">
      <div ref={sheet} className="blueprint__sheet" aria-hidden="true">
        <Plan />
      </div>
      <div className="wrap blueprint__inner">
        <div className="head">
          <span className="label" data-reveal><i /> From line to light</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Every space begins</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}>as a <em>sketch.</em></span></span>
          </h2>
        </div>
        <div ref={box} className="compare" data-reveal>
          <Image src="/images/hero-bg.jpg" alt="Final render of the Noir Residence living room" fill sizes="(max-width: 900px) 100vw, 90vw" />
          <div className="compare__top">
            <Image src="/images/sketch-living.jpg" alt="Concept pencil sketch of the same living room" fill sizes="(max-width: 900px) 100vw, 90vw" />
          </div>
          <span className="compare__tag compare__tag--l">Concept sketch</span>
          <span className="compare__tag compare__tag--r">Final render</span>
          <div className="compare__handle">
            <span className="compare__knob">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
            </span>
          </div>
          <input
            ref={input}
            type="range"
            min={0}
            max={100}
            defaultValue={50}
            aria-label="Compare concept sketch and final interior"
            onInput={(e) => box.current!.style.setProperty('--pos', `${(e.target as HTMLInputElement).value}%`)}
          />
        </div>
        <div className="blueprint__notes">
          <div><span className="label">01</span><p>Hand sketch: proportion, light and the one big idea.</p></div>
          <div><span className="label">02</span><p>Measured drawings resolve every junction and fitting.</p></div>
          <div><span className="label">03</span><p>Photoreal renders by day and night before we build.</p></div>
        </div>
      </div>
    </section>
  );
}
