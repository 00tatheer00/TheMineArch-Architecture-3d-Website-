'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Project } from '@/lib/types';
import { ArrowUR } from './Icons';
import { TLink } from './Motion';

/** Every project as a list; on hover the photo follows the cursor (and tilts with its speed). */
export default function ProjectIndex({ projects }: { projects: Project[] }) {
  const FILTERS = useMemo(() => ['All', ...new Set(projects.map((p) => p.discipline))], [projects]);
  const [filter, setFilter] = useState('All');
  const [hover, setHover] = useState<string | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f, f === 'All' ? projects.length : projects.filter((p) => p.discipline === f).length])),
    [FILTERS, projects],
  );

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    // The floating photo eases after the cursor; the loop runs only until it has caught up.
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {
      const vx = x - cx, vy = y - cy;
      cx += vx * 0.14;
      cy += vy * 0.14;
      const tilt = Math.max(-12, Math.min(12, vx * 0.06));
      if (preview.current) preview.current.style.transform = `translate3d(${cx - 170}px, ${cy - 120}px, 0) rotate(${tilt}deg)`;
      raf = Math.abs(vx) + Math.abs(vy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <section className="index section" id="projects">
      <div className="wrap">
        <div className="index__top">
          <div>
            <span className="label" data-reveal><i /> All projects</span>
            <h2 className="h2 lines index__title" data-reveal>
              <span><span>The <em>index.</em></span></span>
            </h2>
          </div>
          <div className="chips" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button key={f} className={`chip${filter === f ? ' is-on' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f}<sup>{counts[f]}</sup>
              </button>
            ))}
          </div>
        </div>
        <div className="table" onPointerLeave={() => setHover(null)}>
          {projects.map((p, i) => {
            const shown = filter === 'All' || p.discipline === filter;
            return (
              <TLink
                key={`${filter}-${p.slug}`}
                href={`/work/${p.slug}`}
                title={p.title}
                className={`row${shown ? ' is-new' : ' is-out'}`}
                style={{ '--i': i } as React.CSSProperties}
                onPointerEnter={() => setHover(p.slug)}
                data-cursor="Open"
              >
                <span className="row__muted">{String(i + 1).padStart(2, '0')}</span>
                <span className="row__title"><span className="row__fill" data-t={p.title}>{p.title}</span></span>
                <span className="row__muted row__place">{p.place}</span>
                <span className="row__muted row__disc">{p.discipline}</span>
                <span className="row__muted">{p.year}</span>
                <ArrowUR />
              </TLink>
            );
          })}
        </div>
      </div>
      <div ref={preview} className={`preview${hover ? ' is-on' : ''}`} aria-hidden="true">
        {projects.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.slug} src={`/_next/image?url=${encodeURIComponent(p.image)}&w=640&q=75`} alt="" loading="lazy" className={hover === p.slug ? 'is-on' : ''} />
        ))}
      </div>
    </section>
  );
}
