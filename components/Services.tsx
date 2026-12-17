'use client';

import { services } from '@/lib/content';
import Image from 'next/image';
import { ArrowUR } from './Icons';
import { useSite } from './SiteSettings';
import type { CSSProperties } from 'react';

const o = (s: number) => ({ '--o': s }) as CSSProperties;

/** Line icons drawn as architectural sketches; they redraw (and move) on hover. */
const ICONS: Record<(typeof services)[number]['icon'], React.ReactNode> = {
  arch: (
    <>
      <path pathLength={1} style={o(0)} d="M6 80h108" />
      <path pathLength={1} style={o(0.1)} d="M20 80V52h44v28" />
      <path pathLength={1} style={o(0.2)} d="M14 52h92v-4H14z" />
      <path pathLength={1} style={o(0.3)} d="M28 48V24h78v24" />
      <path pathLength={1} style={o(0.35)} d="M22 24h90v-5H22z" />
      <path className="ic-move ic-fins" pathLength={1} style={o(0.45)} d="M36 28v16M42 28v16M48 28v16M54 28v16M60 28v16M66 28v16" />
      <path pathLength={1} style={o(0.5)} d="M74 30h26v14H74zM87 30v14" />
      <path pathLength={1} style={o(0.55)} d="M30 58h26v22M43 58v22" />
      <path className="ic-accent" pathLength={1} style={o(0.65)} d="M66 86h44" />
    </>
  ),
  interior: (
    <>
      <path pathLength={1} style={o(0)} d="M6 82h108" />
      <path pathLength={1} style={o(0.1)} d="M18 80V66c0-4 3-6 7-6h44c4 0 7 2 7 6v14M14 70h10v10M70 70h10v10M24 70h46" />
      <path pathLength={1} style={o(0.25)} d="M30 22h30v24H30z" />
      <path className="ic-accent" pathLength={1} style={o(0.3)} d="M36 40l8-10 6 6 4-4 6 8" />
      <path pathLength={1} style={o(0.4)} d="M98 80V36" />
      <g className="ic-move ic-lamp">
        <path pathLength={1} style={o(0.45)} d="M88 36h20l-5-12h-10z" />
      </g>
      <g className="ic-move ic-swing">
        <path pathLength={1} style={o(0.5)} d="M78 4v16" />
        <path className="ic-accent" pathLength={1} style={o(0.55)} d="M71 26a7 7 0 0 1 14 0z" />
      </g>
    </>
  ),
  viz: (
    <>
      <path pathLength={1} style={o(0)} d="M8 20V8h12M100 8h12v12M112 70v12h-12M20 82H8V70" />
      <path pathLength={1} style={o(0.1)} d="M20 72h80" />
      <path pathLength={1} style={o(0.2)} d="M36 72V46h30v26" />
      <path pathLength={1} style={o(0.3)} d="M66 72l16-8V38l-16 8" />
      <path pathLength={1} style={o(0.4)} d="M33 48l18-18 18 18M51 30l16-8 18 17" />
      <path pathLength={1} style={o(0.5)} d="M47 72V60h8v12M71 52l7-3.5v7L71 59z" />
      <g className="ic-move ic-sun">
        <path className="ic-accent" pathLength={1} style={o(0.55)} d="M101 25a4 4 0 1 1-8 0a4 4 0 1 1 8 0" />
      </g>
      <path className="ic-accent ic-move ic-scan" pathLength={1} style={o(0.65)} d="M14 54h92" />
    </>
  ),
};

export default function Services() {
  const { serviceImages, serviceText } = useSite();
  return (
    <section className="section services" id="services">
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Services</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Three disciplines,</span></span>
            <span><span style={{ '--i': 1 } as CSSProperties}>one <em>studio.</em></span></span>
          </h2>
        </div>
        <div className="tiles">
          {services.map((s, i) => (
            <a key={s.no} href="#contact" className="tile" data-reveal style={{ '--d': `${i * 0.08}s` } as CSSProperties}>
              <span className="tile__media" aria-hidden="true">
                <Image src={serviceImages[s.icon]} alt="" fill sizes="(max-width: 1100px) 100vw, 34vw" quality={72} />
              </span>
              <span className="tile__no">{s.no}</span>
              <svg className="tile__icon" viewBox="0 0 120 90" aria-hidden="true">{ICONS[s.icon]}</svg>
              <span className="tile__body">
                <strong className="tile__title">{serviceText[s.icon].title}</strong>
                <span className="tile__text">{serviceText[s.icon].text}</span>
              </span>
              <span className="tile__go"><ArrowUR /></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
