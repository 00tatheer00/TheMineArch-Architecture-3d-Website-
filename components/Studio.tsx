import Image from 'next/image';
import Counter from './Counter';
import { facts, founderQuote, process, site } from '@/lib/content';

export function Founder() {
  return (
    <section className="section" id="founder">
      <div className="wrap founder__grid">
        <figure className="founder__img" data-reveal="mask">
          <div className="par" data-parallax="0.07">
            <Image src="/images/about-bg.jpg" alt="Raza Jan and the TheMineArch team reviewing models in the studio" fill sizes="(max-width: 820px) 100vw, 42vw" />
          </div>
          <figcaption>The studio, {site.city}</figcaption>
        </figure>
        <div>
          <span className="label" data-reveal><i /> A note from the founder</span>
          <blockquote className="founder__quote" data-reveal style={{ '--d': '0.1s' } as React.CSSProperties}>
            {founderQuote}
          </blockquote>
          <div className="founder__by" data-reveal style={{ '--d': '0.2s' } as React.CSSProperties}>
            <span className="founder__mono">RJ</span>
            <span>
              <strong>{site.founder}</strong>
              <span>{site.founderRole}, TheMineArch</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section className="section" id="approach" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Approach</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Patient design,</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}><em>precise</em> delivery.</span></span>
          </h2>
        </div>
        <ol className="steps">
          {process.map((p, i) => (
            <li key={p.title} className="step" data-reveal style={{ '--d': `${i * 0.1}s`, listStyle: 'none' } as React.CSSProperties}>
              <span className="step__no">0{i + 1} / 04</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
        <div className="facts">
          {facts.map((f, i) => (
            <div key={f.label} className="fact" data-reveal style={{ '--d': `${i * 0.1}s` } as React.CSSProperties}>
              <strong><Counter value={f.value} suffix={f.suffix} /></strong>
              <span>{f.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
