'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { residence } from '@/lib/content';
import { getMode, subscribe, toggleMode, type Mode } from '@/lib/theme';
import { Moon, Sun } from './Icons';

gsap.registerPlugin(ScrollTrigger);

/** Residence 07 in detail — every view crossfades between its day and night render with the site theme. */
export default function Residence() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [mode, setModeState] = useState<Mode>('day');
  const [active, setActive] = useState(0);

  useEffect(() => {
    setModeState(getMode());
    return subscribe(setModeState);
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();
    // Desktop: pin the section and scroll the track sideways.
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - window.innerWidth;
      gsap.to(t, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => setActive(Math.min(residence.length - 1, Math.round(self.progress * (residence.length - 1)))),
        },
      });
      // Images drift slightly inside their frames for depth.
      gsap.utils.toArray<HTMLElement>('.rcard__img').forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, {
          xPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: section.current, start: 'top top', end: () => `+=${dist()}`, scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  // Mobile: track the snapped card for the counter.
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (window.innerWidth >= 900) return;
    const card = el.querySelector<HTMLElement>('.rcard');
    if (!card) return;
    setActive(Math.round(el.scrollLeft / (card.offsetWidth + 14)));
  };

  return (
    <section ref={section} className="residence" id="residence">
      <div className="residence__inner">
        <div className="wrap residence__head">
          <div>
            <span className="label" data-reveal><i /> Residence 07 — in detail</span>
            <h2 className="h2 lines" data-reveal>
              <span><span>One house,</span></span>
              <span><span style={{ '--i': 1 } as React.CSSProperties}>two <em>lights.</em></span></span>
            </h2>
          </div>
          <div className="residence__aside" data-reveal style={{ '--d': '0.15s' } as React.CSSProperties}>
            <p className="lead">
              Every view is rendered twice — at 14:00 and at 21:30. Switch the site between day and night and the whole house changes with it.
            </p>
            <button className="pill" onClick={toggleMode}>
              {mode === 'day' ? <Moon /> : <Sun />}
              <span>See it by {mode === 'day' ? 'night' : 'day'}</span>
            </button>
          </div>
        </div>

        <div ref={track} className="residence__track" onScroll={onScroll}>
          {residence.map((v, i) => (
            <figure key={v.key} className="rcard">
              <div className="rcard__frame">
                <div className="rcard__img">
                  <Image src={`/images/r07/${v.key}-day.jpg`} alt={`Residence 07 — ${v.title}, day render`} fill sizes="(max-width: 900px) 86vw, 62vw" className="rcard__day" />
                  <Image src={`/images/r07/${v.key}-night.jpg`} alt="" aria-hidden="true" fill sizes="(max-width: 900px) 86vw, 62vw" className="rcard__night" />
                </div>
                <span className="rcard__time">{mode === 'day' ? '14:00' : '21:30'}</span>
                <span className="rcard__spec">{v.spec}</span>
              </div>
              <figcaption>
                <span className="rcard__no">{String(i + 1).padStart(2, '0')} / {String(residence.length).padStart(2, '0')}</span>
                <strong>{v.title}</strong>
                <p>{v.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="wrap residence__foot">
          <div className="residence__bar" aria-hidden="true">
            <span style={{ transform: `scaleX(${(active + 1) / residence.length})` }} />
          </div>
          <span className="residence__count">
            {String(active + 1).padStart(2, '0')} — {String(residence.length).padStart(2, '0')}
          </span>
        </div>
      </div>
    </section>
  );
}
