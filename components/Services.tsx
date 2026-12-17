'use client';

import { services } from '@/lib/content';
import Image from 'next/image';
import { ArrowUR } from './Icons';
import { useSite } from './SiteSettings';
import { SectionTitle } from './RichText';
import { TLink } from './Motion';
import { slugOf } from '@/lib/categories';
import type { CSSProperties } from 'react';

export default function Services() {
  const { serviceImages, serviceText, servicesTitle } = useSite();
  return (
    <section className="section services" id="services">
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Services</span>
          <SectionTitle text={servicesTitle} />
        </div>
        <div className="tiles">
          {services.map((s, i) => (
            <TLink
              key={s.no}
              href={`/services/${slugOf(s.icon)}`}
              title={serviceText[s.icon].title}
              className="tile"
              data-cursor="View"
              data-reveal
              style={{ '--d': `${i * 0.08}s` } as CSSProperties}
            >
              <span className="tile__media" aria-hidden="true">
                <Image src={serviceImages[s.icon]} alt="" fill sizes="(max-width: 1100px) 100vw, 34vw" quality={72} />
              </span>
              <span className="tile__no">{s.no}</span>
              <span className="tile__body">
                <strong className="tile__title">{serviceText[s.icon].title}</strong>
                <span className="tile__text">{serviceText[s.icon].text}</span>
              </span>
              <span className="tile__go"><ArrowUR /></span>
            </TLink>
          ))}
        </div>
      </div>
    </section>
  );
}
