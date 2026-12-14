'use client';

import Image from 'next/image';
import { materials } from '@/lib/content';

/** Material library: textures generated with Python; tiles tilt and catch light under the cursor. */
export default function Materials() {
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  };
  const leave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };

  return (
    <section className="section materials" id="materials">
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Material library</span>
          <div>
            <h2 className="h2 lines" data-reveal>
              <span><span>Honest materials</span></span>
              <span><span style={{ '--i': 1 } as React.CSSProperties}>that <em>age well.</em></span></span>
            </h2>
            <p className="lead" style={{ marginTop: 24 }} data-reveal>
              A palette we return to: tactile, durable and beautiful in both daylight and lamplight.
            </p>
          </div>
        </div>
        <div className="mat-grid">
          {materials.map((m, i) => (
            <div key={m.file} className="mat" data-reveal style={{ '--d': `${(i % 4) * 0.08}s` } as React.CSSProperties}>
              <div className="mat__tile" onPointerMove={move} onPointerLeave={leave}>
                <Image src={`/images/materials/${m.file}.jpg`} alt={`${m.name} sample`} fill sizes="(max-width: 520px) 100vw, (max-width: 1100px) 50vw, 25vw" />
                <span className="mat__sheen" />
                <span className="mat__no">M—{String(i + 1).padStart(2, '0')}</span>
                <div className="mat__info">
                  <strong>{m.name}</strong>
                  <span>{m.spec}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
