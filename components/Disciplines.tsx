'use client';

import Image from 'next/image';
import { useState } from 'react';
import { disciplines } from '@/lib/content';

/** Four disciplines as expanding image panels (horizontal on desktop, stacked on mobile). */
export default function Disciplines() {
  const [open, setOpen] = useState(0);

  return (
    <section className="section disciplines" id="disciplines">
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Disciplines</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Four disciplines,</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}>one <em>continuous</em> idea.</span></span>
          </h2>
        </div>

        <div className="panels" data-reveal>
          {disciplines.map((d, i) => {
            const isOpen = open === i;
            return (
              <article
                key={d.no}
                className={`panel${isOpen ? ' is-open' : ''}`}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
              >
                <button
                  className="panel__hit"
                  aria-expanded={isOpen}
                  aria-controls={`panel-${d.no}`}
                  onClick={() => setOpen(i)}
                >
                  <span className="sr-only">{d.title}</span>
                </button>
                <div className="panel__img">
                  <Image src={d.image} alt="" fill sizes="(max-width: 900px) 100vw, 55vw" />
                </div>
                <div className="panel__shade" />
                <span className="panel__no">{d.no}</span>
                <h3 className="panel__title">{d.title}</h3>
                <div className="panel__body" id={`panel-${d.no}`} aria-hidden={!isOpen}>
                  <div>
                    <p>{d.text}</p>
                    <ul>
                      {d.points.map((pt, k) => (
                        <li key={pt}><span>{String(k + 1).padStart(2, '0')}</span>{pt}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
