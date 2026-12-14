'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

/** Concept sketch (generated with Python) ↔ final render. Draggable, keyboard accessible. */
export default function Compare() {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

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
    <section className="section" id="process-compare">
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> From line to light</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Every space begins</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}>as a <em>sketch.</em></span></span>
          </h2>
        </div>
        <div ref={box} className="compare" data-reveal>
          <Image src="/images/hero-bg.jpg" alt="Final render of the Noir Residence living room" fill sizes="100vw" />
          <div className="compare__top">
            <Image src="/images/sketch-living.jpg" alt="Concept pencil sketch of the same living room" fill sizes="100vw" />
          </div>
          <span className="compare__tag compare__tag--l">Concept sketch</span>
          <span className="compare__tag compare__tag--r">Final</span>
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
        <div className="compare__cap">
          <span>Noir Residence — living room</span>
          <span>Drag to compare</span>
        </div>
      </div>
    </section>
  );
}
