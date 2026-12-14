'use client';

import Image from 'next/image';
import { useRef } from 'react';
import Counter from './Counter';
import { facts, founderQuote, process, site } from '@/lib/content';
import { useInView, useScrollVar } from '@/lib/motion';

export function Founder() {
  const sig = useRef<HTMLDivElement>(null);
  useInView(sig);
  // Break the quote into short lines that rise in one after another.
  const words = founderQuote.split(' ');
  const lines: string[] = [];
  for (let i = 0; i < words.length; i += 4) lines.push(words.slice(i, i + 4).join(' '));

  return (
    <section className="founder" id="founder">
      <figure className="founder__media" data-reveal="mask">
        <div className="founder__par" data-parallax="0.08">
          <Image src="/images/about-bg.jpg" alt="Raza Jan and the TheMineArch team reviewing models in the studio" fill sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
        <figcaption>The studio, {site.city}</figcaption>
      </figure>
      <div className="founder__text">
        <span className="label" data-reveal><i /> A note from the founder</span>
        <blockquote className="founder__quote lines" data-reveal>
          {lines.map((l, i) => (
            <span key={i}><span style={{ '--i': i } as React.CSSProperties}>{i === 0 ? '“' : ''}{l}{i === lines.length - 1 ? '”' : ''}</span></span>
          ))}
        </blockquote>
        <div ref={sig} className="founder__sig">
          <span className="founder__name">{site.founder}</span>
          <svg viewBox="0 0 320 40" aria-hidden="true">
            <path pathLength={1} d="M4 28C60 10 120 34 170 22S268 6 316 18" />
          </svg>
          <span className="founder__role">{site.founderRole}, TheMineArch · since {site.founded}</span>
        </div>
      </div>
    </section>
  );
}

const ICONS = [
  // Listen — a site pin with contour lines
  'M12 20s-5-4.6-5-8.6a5 5 0 0 1 10 0C17 15.4 12 20 12 20zM12 11.4m-1.8 0a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0M3 21c3-1.6 15-1.6 18 0',
  // Draw — a pencil on a line
  'M4 20l3.6-.9L18.5 8.2a1.8 1.8 0 0 0 0-2.6l-.1-.1a1.8 1.8 0 0 0-2.6 0L4.9 16.4 4 20zM14.5 7.2l2.3 2.3M3 22h9',
  // Resolve — set square and grid
  'M4 20V4l16 16H4zM7.5 16.5v-4l4 4h-4zM4 8h2M4 12h2M8 20v-2M12 20v-2',
  // Build — a tower crane
  'M6 21V4h2v17M3 21h8M8 4h13l-3 3M18 7v5M16 12h4v3h-4zM6 4L3 7h5',
];

export function Process() {
  const line = useRef<HTMLOListElement>(null);
  useScrollVar(line, { start: 'top 80%', end: 'bottom 55%' });

  return (
    <section className="section process" id="approach">
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Approach</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Patient design,</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}><em>precise</em> delivery.</span></span>
          </h2>
        </div>
        <ol ref={line} className="timeline">
          <span className="timeline__rail" aria-hidden="true"><span /></span>
          {process.map((p, i) => (
            <li key={p.title} className="tstep" style={{ '--i': i } as React.CSSProperties}>
              <span className="tstep__dot" aria-hidden="true" />
              <svg className="tstep__icon" viewBox="0 0 24 24" aria-hidden="true">
                <path pathLength={1} d={ICONS[i]} />
              </svg>
              <span className="tstep__no">0{i + 1} / 04</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Numbers() {
  return (
    <section className="numbers" aria-label="Studio in numbers">
      <div className="numbers__grid" aria-hidden="true" />
      <div className="wrap numbers__row">
        {facts.map((f, i) => (
          <div key={f.label} className="num" data-reveal style={{ '--d': `${i * 0.1}s` } as React.CSSProperties}>
            <strong><Counter value={f.value} suffix={f.suffix} /></strong>
            <span>{f.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
