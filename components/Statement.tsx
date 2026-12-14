'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { statement, site, disciplines } from '@/lib/content';
import { prefersReduced, useScrollVar } from '@/lib/motion';
import { Elevation } from './Drawings';

gsap.registerPlugin(ScrollTrigger);

/** Studio manifesto: words light up on scroll over a self-drawing elevation, then a marquee. */
export default function Statement() {
  const text = useRef<HTMLParagraphElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useScrollVar(sheet, { start: 'top 90%', end: 'bottom 30%', trigger: section });

  useEffect(() => {
    if (prefersReduced()) {
      text.current?.querySelectorAll<HTMLElement>('.w').forEach((w) => (w.style.opacity = '1'));
      return;
    }
    const ctx = gsap.context(() => {
      gsap.to('.manifesto__text .w', {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: text.current, start: 'top 80%', end: 'bottom 50%', scrub: 0.6 },
      });
      // Marquee: constant drift, nudged by scroll velocity (direction-aware).
      const tween = gsap.to(track.current, { xPercent: -50, ease: 'none', duration: 38, repeat: -1 });
      ScrollTrigger.create({
        trigger: track.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 260);
          gsap.to(tween, { timeScale: v === 0 ? 1 : v, duration: 0.25, overwrite: true });
          gsap.to(tween, { timeScale: 1, duration: 1.2, delay: 0.25 });
        },
      });
    }, section);
    return () => ctx.revert();
  }, []);

  const words = disciplines.map((d) => d.title);

  return (
    <section ref={section} className="manifesto" id="studio">
      <div ref={sheet} className="manifesto__sheet" aria-hidden="true">
        <Elevation />
      </div>
      <div className="wrap manifesto__grid">
        <span className="label" data-reveal><i /> The studio</span>
        <div>
          <p ref={text} className="manifesto__text">
            <span className="sr-only">{statement}</span>
            {statement.split(' ').map((w, i) => (
              <span key={i} aria-hidden="true">
                <span className="w">{w}</span>{' '}
              </span>
            ))}
          </p>
          <dl className="manifesto__meta" data-reveal>
            <div><dt className="label">Founder</dt><dd>{site.founder}</dd></div>
            <div><dt className="label">Established</dt><dd>{site.founded}, {site.city}</dd></div>
            <div><dt className="label">Practice</dt><dd>{words.join(' · ')}</dd></div>
          </dl>
        </div>
      </div>
      <div className="marquee" aria-hidden="true">
        <div ref={track} className="marquee__track">
          {[0, 1].map((k) => (
            <div key={k} className="marquee__set">
              {words.map((w, i) => (
                <span key={w} className={i % 2 ? 'is-outline' : ''}>
                  {i === 1 ? <em>{w}</em> : w}
                  <svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" /></svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
