'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { founderQuote, site } from '@/lib/content';
import { useInView } from '@/lib/motion';

export default function Founder() {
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
