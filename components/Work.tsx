import Image from 'next/image';
import { featured } from '@/lib/content';
import { ArrowUR } from './Icons';
import ProjectIndex from './ProjectIndex';

export default function Work() {
  return (
    <section className="section" id="work" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="head">
          <span className="label" data-reveal><i /> Selected work</span>
          <h2 className="h2 lines" data-reveal>
            <span><span>Recent projects,</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}>quietly <em>remarkable.</em></span></span>
          </h2>
        </div>

        {featured.map((p, i) => (
          <article key={p.slug} className="feature">
            <a href="#contact" className="feature__media" data-reveal="mask" aria-label={`View project — ${p.title}`}>
              <div className="par" data-parallax="0.07">
                <Image src={p.image} alt={p.alt} fill sizes="(max-width: 820px) 100vw, 66vw" />
              </div>
              <span className="feature__cta">View project <ArrowUR /></span>
            </a>
            <div className="feature__info" data-reveal style={{ '--d': '0.15s' } as React.CSSProperties}>
              <div>
                <span className="feature__no">({String(i + 1).padStart(2, '0')}) — {p.discipline}</span>
                <h3 className="feature__title">{p.title}</h3>
                <p>{p.summary}</p>
              </div>
              <dl className="feature__specs">
                <dt>Location</dt><dd>{p.place}</dd>
                <dt>Year</dt><dd>{p.year}</dd>
                <dt>Scope</dt><dd>{p.discipline}</dd>
              </dl>
            </div>
          </article>
        ))}

        <ProjectIndex />
      </div>
    </section>
  );
}
