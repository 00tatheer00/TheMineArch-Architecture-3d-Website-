'use client';

import Image from 'next/image';
import { useEffect, type CSSProperties } from 'react';
import type { Project, ServiceKey } from '@/lib/types';
import { CATEGORIES } from '@/lib/categories';
import { ArrowUR } from './Icons';
import { Roll, TLink } from './Motion';
import { useSite } from './SiteSettings';

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;

/** One service: its photo and line on top, then every project in that category. */
export default function CategoryView({ category, projects }: { category: ServiceKey; projects: Project[] }) {
  const { serviceText, serviceImages } = useSite();
  const t = serviceText[category];
  const others = CATEGORIES.filter((c) => c.key !== category);
  // the page opens on a photograph: light nav until scrolled
  useEffect(() => {
    document.documentElement.classList.add('has-hero');
    return () => document.documentElement.classList.remove('has-hero');
  }, []);

  return (
    <article className="cat" id="top">
      <header className="cat__hero">
        <div className="cat__photo intro-mask">
          <Image src={serviceImages[category]} alt="" fill preload sizes="100vw" quality={72} />
        </div>
        <div className="wrap cat__head">
          <TLink href="/#services" className="cat__back"><Roll>← All services</Roll></TLink>
          <h1 className="display">
            <span className="intro-line"><span style={d(0.15)}>{t.title}</span></span>
          </h1>
          <div className="cat__meta intro-in" style={d(0.45)}>
            <p>{t.text}</p>
            <span className="label">{String(projects.length).padStart(2, '0')} {projects.length === 1 ? 'project' : 'projects'}</span>
          </div>
        </div>
      </header>

      <section className="wrap cat__body">
        {projects.length ? (
          <div className="cat__grid">
            {projects.map((p, i) => (
              <TLink key={p.slug} href={`/work/${p.slug}`} title={p.title} className="pcard" data-cursor="View" data-reveal style={d((i % 2) * 0.1)}>
                <span className="pcard__img">
                  <Image src={p.image} alt={p.alt} fill sizes="(max-width: 800px) 100vw, 50vw" quality={72} />
                </span>
                <span className="pcard__cap">
                  <span>
                    <strong>{p.title}</strong>
                    <span>{[p.place, p.year].filter(Boolean).join(' · ')}</span>
                  </span>
                  <ArrowUR />
                </span>
              </TLink>
            ))}
          </div>
        ) : (
          <div className="cat__empty" data-reveal>
            <p>New {t.title.toLowerCase()} projects are on their way.</p>
            <TLink href="/#contact" className="btn btn--solid" data-magnetic><Roll>Start a project</Roll></TLink>
          </div>
        )}

        <nav className="cat__more" aria-label="Other services">
          <span className="label"><i /> Other services</span>
          <div>
            {others.map((c) => (
              <TLink key={c.key} href={`/services/${c.slug}`} title={serviceText[c.key].title} className="cat__link">
                <Roll>{serviceText[c.key].title}</Roll>
                <ArrowUR />
              </TLink>
            ))}
          </div>
        </nav>
      </section>
    </article>
  );
}
