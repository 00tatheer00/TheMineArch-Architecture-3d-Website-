'use client';

import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Project } from '@/lib/content';
import { ArrowUR } from './Icons';
import { Roll, TLink } from './Motion';

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;

/** A project page: big title, two lines of facts, the photos — and the next project. */
export default function ProjectView({ project: p, next }: { project: Project; next: Project }) {
  return (
    <article className="pv" id="top">
      <header className="wrap pv__head">
        <TLink href="/#projects" className="pv__back"><Roll>← All projects</Roll></TLink>
        <h1 className="display pv__title">
          {p.title.split(' ').map((w, i) => (
            <span key={i}>
              <span className="intro-line"><span style={d(0.1 + i * 0.1)}>{w}</span></span>{' '}
            </span>
          ))}
        </h1>
        <dl className="pv__facts intro-in" style={d(0.5)}>
          <div><dt className="label">Location</dt><dd>{p.place}</dd></div>
          <div><dt className="label">Year</dt><dd>{p.year}</dd></div>
          <div><dt className="label">Discipline</dt><dd>{p.discipline}</dd></div>
          {p.facts.map((f) => (
            <div key={f.label}><dt className="label">{f.label}</dt><dd>{f.value}</dd></div>
          ))}
        </dl>
      </header>

      <figure className="pv__hero intro-mask">
        <div className="pv__par" data-parallax="0.08">
          <Image src={p.image} alt={p.alt} fill priority sizes="100vw" />
        </div>
      </figure>

      <div className="wrap pv__body">
        <p className="pv__lead lines" data-reveal>
          <span><span>{p.summary}</span></span>
        </p>
        {/* CONFIRM: replace these detail crops with the project's own gallery photos */}
        <div className="pv__grid">
          {['30% 60%', '78% 40%'].map((pos, i) => (
            <figure key={pos} className="pv__shot" data-reveal="mask" style={d(i * 0.12)}>
              <Image src={p.image} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectPosition: pos }} />
            </figure>
          ))}
        </div>
      </div>

      <TLink href={`/work/${next.slug}`} title={next.title} className="pv__next" data-cursor="Next">
        <span className="pv__next-img">
          <Image src={next.image} alt="" fill sizes="100vw" />
        </span>
        <span className="wrap pv__next-in">
          <span className="label">Next project</span>
          <strong>{next.title}</strong>
          <ArrowUR />
        </span>
      </TLink>
    </article>
  );
}
