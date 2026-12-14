'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { materials } from '@/lib/content';
import { prefersReduced } from '@/lib/motion';

/** Material library: a sample board — one large swatch, a row of samples that fly in and settle. */
export default function Materials() {
  const [active, setActive] = useState(0);
  const touched = useRef(false);
  const section = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const visible = useRef(false);

  // Samples scatter in once, then settle into the board.
  useEffect(() => {
    const el = board.current!;
    const chips = el.querySelectorAll<HTMLElement>('.swatch');
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (!e.isIntersecting || el.dataset.played) return;
        el.dataset.played = '1';
        if (prefersReduced()) return;
        gsap.from(chips, {
          x: () => gsap.utils.random(-160, 160),
          y: () => gsap.utils.random(60, 220),
          rotate: () => gsap.utils.random(-28, 28),
          opacity: 0,
          duration: 1.4,
          ease: 'expo.out',
          stagger: 0.06,
        });
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gentle auto-advance while on screen, until someone picks a sample.
  useEffect(() => {
    if (prefersReduced()) return;
    const id = setInterval(() => {
      if (!touched.current && visible.current && document.visibilityState === 'visible') setActive((a) => (a + 1) % materials.length);
    }, 3600);
    return () => clearInterval(id);
  }, []);

  const pick = (i: number) => {
    touched.current = true;
    setActive(i);
  };
  const m = materials[active];

  return (
    <section ref={section} className="section materials" id="materials">
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Material library</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Honest materials</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}>that <em>age well.</em></span></span>
          </h2>
        </div>

        <div className="mlib">
          <div className="mlib__stage" data-reveal="mask">
            {materials.map((x, i) => (
              <div key={x.file} className={`mlib__img${i === active ? ' is-on' : ''}`}>
                <Image src={`/images/materials/${x.file}.jpg`} alt={i === active ? x.name : ''} fill sizes="(max-width: 900px) 100vw, 50vw" />
              </div>
            ))}
            <div className="mlib__caption">
              <span className="mlib__no">M—{String(active + 1).padStart(2, '0')}</span>
              <strong key={m.name} className="mlib__name">{m.name}</strong>
              <span className="mlib__spec">{m.spec}</span>
            </div>
          </div>

          <div className="mlib__side">
            <p className="lead">
              A short palette we return to: tactile, durable and beautiful in both daylight and lamplight. Choose a sample.
            </p>
            <div ref={board} className="mlib__board" role="tablist" aria-label="Material samples">
              {materials.map((x, i) => (
                <button
                  key={x.file}
                  role="tab"
                  aria-selected={i === active}
                  className={`swatch${i === active ? ' is-on' : ''}`}
                  onClick={() => pick(i)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && pick(i)}
                >
                  <span className="swatch__img">
                    <Image src={`/images/materials/${x.file}.jpg`} alt="" fill sizes="120px" />
                  </span>
                  <span className="swatch__name">{x.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
