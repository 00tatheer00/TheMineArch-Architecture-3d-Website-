'use client';

import Image from 'next/image';
import { useState } from 'react';
import { disciplines } from '@/lib/content';

export default function Disciplines() {
  const [open, setOpen] = useState(0);
  return (
    <section className="section" id="disciplines" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Disciplines</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Four disciplines,</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}>one <em>continuous</em> idea.</span></span>
          </h2>
        </div>
        <div className="disc">
          {disciplines.map((d, i) => (
            <div key={d.title} className={`disc__item${open === i ? ' is-open' : ''}`} data-reveal style={{ '--d': `${i * 0.08}s` } as React.CSSProperties}>
              <button className="disc__row" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                <span className="label disc__no">{d.no}</span>
                <span className="disc__title">{d.title}</span>
                <span className="disc__text">{d.text}</span>
                <span className="disc__plus" aria-hidden="true" />
              </button>
              <div className="disc__body">
                <div className="disc__inner">
                  <div className="disc__content">
                    <div className="disc__img">
                      <Image src={d.image} alt="" fill sizes="(max-width: 820px) 100vw, 40vw" />
                    </div>
                    <ul className="disc__points">
                      {d.points.map((p, j) => (
                        <li key={p}>{p}<span>0{j + 1}</span></li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
