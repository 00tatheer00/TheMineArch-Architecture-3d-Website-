'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { index } from '@/lib/content';
import { ArrowUR } from './Icons';

const FILTERS = ['All', 'Architecture', 'Interior', 'Landscape', 'Workplace', 'Building'];

export default function ProjectIndex() {
  const [filter, setFilter] = useState('All');
  const [hover, setHover] = useState<string | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  const images = useMemo(() => [...new Set(index.map((p) => p.image))], []);
  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f, f === 'All' ? index.length : index.filter((p) => p.discipline === f).length])),
    [],
  );

  // Floating preview that eases after the cursor (transform only).
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      if (preview.current) preview.current.style.transform = `translate3d(${cx + 24}px, ${cy - 110}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <div className="index" id="index">
      <div className="index__top">
        <div>
          <span className="label" data-reveal><i /> Project index</span>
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
        {index.map((p, i) => {
          const shown = filter === 'All' || p.discipline === filter;
          return (
            <a
              key={`${filter}-${p.no}`}
              href="#contact"
              className={`row${shown ? ' is-new' : ' is-out'}`}
              style={{ '--i': i } as React.CSSProperties}
              onPointerEnter={() => setHover(p.image)}
            >
              <span className="row__muted">{p.no}</span>
              <span className="row__title">{p.title}</span>
              <span className="row__muted row__place">{p.place}</span>
              <span className="row__muted row__disc">{p.discipline}</span>
              <span className="row__muted">{p.year}</span>
              <ArrowUR />
            </a>
          );
        })}
      </div>
      <div ref={preview} className={`preview${hover ? ' is-on' : ''}`} aria-hidden="true">
        {images.map((src) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={`/_next/image?url=${encodeURIComponent(src)}&w=640&q=75`} alt="" loading="lazy" className={hover === src ? 'is-on' : ''} />
        ))}
      </div>
    </div>
  );
}
