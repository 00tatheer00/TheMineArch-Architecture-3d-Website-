'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Project } from '@/lib/types';
import { ArrowUR } from './Icons';
import { TLink } from './Motion';
import { useSite } from './SiteSettings';

gsap.registerPlugin(ScrollTrigger);

/** Selected work: full-bleed project cards that stack as you scroll. */
export default function Work({ projects: featured }: { projects: Project[] }) {
  const { serviceText } = useSite();
  const stack = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray<HTMLElement>('.scard', stack.current);
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        // Each card's image drifts inside its frame.
        gsap.fromTo(card.querySelector('.scard__img'), { yPercent: -7 }, {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
        });
        if (!next) return;
        // As the next card slides over, this one recedes.
        const st = { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true };
        gsap.to(card.querySelector('.scard__inner'), { scale: 0.92, ease: 'none', scrollTrigger: st });
        gsap.to(card.querySelector('.scard__dim'), { opacity: 0.6, ease: 'none', scrollTrigger: st });
      });
    });
    return () => mm.revert();
  }, [featured]);

  return (
    <section className="work" id="work">
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Selected work</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Recent projects,</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}>quietly <em>remarkable.</em></span></span>
          </h2>
        </div>
      </div>

      <div ref={stack} className="stack">
        {featured.map((p, i) => (
          <article key={p.slug} className="scard" style={{ '--i': i } as React.CSSProperties}>
            <TLink href={`/work/${p.slug}`} title={p.title} className="scard__inner" aria-label={`View project — ${p.title}`} data-cursor="View">
              <div className="scard__img">
                <Image src={p.image} alt={p.alt} fill sizes="100vw" />
              </div>
              <div className="scard__shade" />
              <div className="scard__dim" />
              <div className="scard__top">
                <span>({String(i + 1).padStart(2, '0')})</span>
                <span>{serviceText[p.category].title}</span>
              </div>
              <div className="scard__info">
                <div>
                  <h3 className="scard__title">{p.title}</h3>
                  <p>{p.summary}</p>
                </div>
                <div className="scard__specs">
                  <dl>
                    <div><dt>Location</dt><dd>{p.place}</dd></div>
                    <div><dt>Year</dt><dd>{p.year}</dd></div>
                  </dl>
                  <span className="scard__cta">View project <ArrowUR /></span>
                </div>
              </div>
            </TLink>
          </article>
        ))}
      </div>
    </section>
  );
}
