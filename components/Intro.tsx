'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '@/lib/content';
import { useSite } from './SiteSettings';
import { prefersReduced } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

/** One line about the studio (words light up as you scroll), then a velocity-aware marquee. */
export default function Intro() {
  const { statement } = useSite();
  const text = useRef<HTMLParagraphElement>(null);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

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
        scrollTrigger: { trigger: text.current, start: 'top 80%', end: 'bottom 55%', scrub: 0.6 },
      });
      const tween = gsap.to(track.current, { xPercent: -50, ease: 'none', duration: 36, repeat: -1 });
      ScrollTrigger.create({
        trigger: track.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 260);
          // One tween at a time: speed up with the scroll, then ease back to normal.
          gsap.to(tween, {
            timeScale: v === 0 ? 1 : v,
            duration: 0.25,
            overwrite: true,
            onComplete: () => void gsap.to(tween, { timeScale: 1, duration: 1.2, overwrite: true }),
          });
        },
      });
    }, section);
    return () => ctx.revert();
  }, [statement]);

  const words = services.map((s) => s.title);

  return (
    <section ref={section} className="manifesto" id="studio">
      <div className="wrap manifesto__grid">
        <span className="label" data-reveal><i /> The studio</span>
        <p ref={text} className="manifesto__text">
          <span className="sr-only">{statement}</span>
          {statement.split(' ').map((w, i) => (
            <span key={i} aria-hidden="true">
              <span className="w">{w}</span>{' '}
            </span>
          ))}
        </p>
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
