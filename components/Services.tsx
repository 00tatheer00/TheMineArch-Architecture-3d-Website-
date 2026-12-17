'use client';

import { services } from '@/lib/content';
import { ArrowUR } from './Icons';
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
  landscape: (
    <>
      <g className="ic-move ic-spin">
        <path className="ic-accent" pathLength={1} style={o(0)} d="M96 26a9 9 0 1 1-18 0a9 9 0 1 1 18 0M87 10v-5M87 47v-5M71 26h-5M108 26h-5M75 14l-3-3M102 41l-3-3M75 38l-3 3M102 11l-3 3" />
      </g>
      <path pathLength={1} style={o(0.15)} d="M6 80h108" />
      <path pathLength={1} style={o(0.25)} d="M34 80V56" />
      <g className="ic-move ic-sway">
        <path pathLength={1} style={o(0.3)} d="M34 58c-16 0-20-14-12-22-4-12 10-20 18-12 8-8 22 0 18 12 8 8 4 22-12 22" />
      </g>
      <path pathLength={1} style={o(0.45)} d="M56 86h52v-6H56z" />
      <path className="ic-accent ic-move ic-wave" pathLength={1} style={o(0.55)} d="M62 83c4-2 6-2 10 0s6 2 10 0 6-2 10 0 6 2 10 0" />
    </>
  ),
  build: (
    <>
      <path pathLength={1} style={o(0)} d="M6 82h108" />
      <path pathLength={1} style={o(0.1)} d="M28 82V12M36 82V12M28 20l8 8M36 20l-8 8M28 36l8 8M36 36l-8 8M28 52l8 8M36 52l-8 8M28 68l8 8M36 68l-8 8" />
      <g className="ic-move ic-jib">
        <path pathLength={1} style={o(0.3)} d="M16 12h96M32 12l-12 8M32 12l36 0" />
        <path className="ic-accent" pathLength={1} style={o(0.45)} d="M92 12v30M86 42h12v8H86z" />
      </g>
      <path pathLength={1} style={o(0.5)} d="M62 82V58h36v24M62 70h36M74 58v24M86 58v24" />
    </>
  ),
};

export default function Services() {
  return (
    <section className="section services" id="services">
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Services</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Four disciplines,</span></span>
            <span><span style={{ '--i': 1 } as CSSProperties}>one <em>studio.</em></span></span>
          </h2>
        </div>
        <div className="tiles">
          {services.map((s, i) => (
            <a
              key={s.no}
              href="#contact"
              className="tile"
              data-reveal
              style={{ '--d': `${i * 0.08}s` } as CSSProperties}
              onPointerEnter={(e) => {
                const b = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty('--mx', `${e.clientX - b.left}px`);
                e.currentTarget.style.setProperty('--my', `${e.clientY - b.top}px`);
              }}
            >
              <span className="tile__no">{s.no}</span>
              <svg className="tile__icon" viewBox="0 0 120 90" aria-hidden="true">{ICONS[s.icon]}</svg>
              <span className="tile__body">
                <strong className="tile__title">{s.title}</strong>
                <span className="tile__text">{s.text}</span>
              </span>
              <span className="tile__go"><ArrowUR /></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
