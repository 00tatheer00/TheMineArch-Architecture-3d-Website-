'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger);

export default function Work() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mm = gsap.matchMedia();

    // Desktop: pin the section and translate the track horizontally with the scroll.
    mm.add('(min-width: 900px)', () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth;
      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => '+=' + distance(),
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (st) => {
            if (bar.current) bar.current.style.transform = `scaleX(${st.progress})`;
          },
        },
      });

      // Each image drifts inside its frame for depth.
      el.querySelectorAll<HTMLElement>('.project__img img').forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('.project'),
              containerAnimation: tween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          },
        );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={section} className="work" id="work" aria-label="Featured work">
      <div ref={track} className="work__track">
        <div className="work__intro">
          <p className="label" data-reveal><span>(03)</span> Featured work</p>
          <h2 className="h2 work__title" data-reveal>
            Selected <span className="gold">projects</span>
          </h2>
          <p className="work__lead" data-reveal>
            Projects for homeowners, developers and corporations across finance, hospitality, education and
            retail — each one designed from the inside out.
          </p>
          <span className="work__hint" data-reveal>
            Scroll to explore
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </div>

        {projects.map((p, i) => (
          <article key={p.title} className="project" data-reveal>
            <a href="#contact" className="project__link" data-cursor="View">
              <div className="project__img">
                <Image src={p.image} alt={p.alt} fill sizes="(max-width: 900px) 92vw, 60vw" priority={false} />
              </div>
              <div className="project__meta">
                <span className="project__no">{String(i + 1).padStart(2, '0')}</span>
                <h3>{p.title}</h3>
                <span className="project__info">
                  {p.category} · {p.location} · {p.year}
                </span>
              </div>
            </a>
          </article>
        ))}
      </div>
      <div className="work__progress" aria-hidden="true">
        <span ref={bar} />
      </div>
    </section>
  );
}
