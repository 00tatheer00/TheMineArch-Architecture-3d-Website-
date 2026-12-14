'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { statement, site } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger);

/** Words light up one by one as you scroll through the statement. */
export default function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ref.current?.querySelectorAll<HTMLElement>('.w').forEach((w) => (w.style.opacity = '1'));
      return;
    }
    const ctx = gsap.context(() => {
      gsap.to('.statement__text .w', {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: ref.current, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section className="statement" id="studio">
      <div className="wrap statement__grid">
        <span className="label" data-reveal><i /> The studio</span>
        <div>
          <p ref={ref} className="statement__text">
            <span className="sr-only">{statement}</span>
            {statement.split(' ').map((w, i) => (
              <span key={i} aria-hidden="true">
                <span className="w">{w}</span>{' '}
              </span>
            ))}
          </p>
          <div className="statement__meta" data-reveal>
            <div><span className="label">Founder</span>{site.founder}</div>
            <div><span className="label">Established</span>{site.founded}</div>
            <div><span className="label">Practice</span>Architecture · Interiors · Landscape · Building</div>
          </div>
        </div>
      </div>
    </section>
  );
}
