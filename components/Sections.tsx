import Image from 'next/image';
import SplitWords from './SplitWords';
import Counter from './Counter';
import Logo from './Logo';
import { services, stats, process, principles, journal, founder, site, nav } from '@/lib/content';

const d = (s: number) => ({ '--delay': `${s}s` }) as React.CSSProperties;

function Label({ no, children }: { no: string; children: React.ReactNode }) {
  return (
    <p className="label" data-reveal>
      <span>({no})</span> {children}
    </p>
  );
}

export function Marquee() {
  const items = ['Architecture', 'Interior', 'Landscape', 'Building', 'Since 2007'];
  const row = (
    <div className="marquee__row">
      {items.map((t) => (
        <span key={t}>
          {t}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" /></svg>
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">{row}{row}</div>
    </div>
  );
}

export function Studio() {
  return (
    <section className="section studio" id="studio">
      <div className="container studio__grid">
        <div>
          <Label no="01">The Studio</Label>
          <SplitWords
            as="h2"
            className="h2"
            text="We create spaces that blend function with quiet, lasting beauty."
            gold={['quiet,', 'lasting']}
          />
        </div>
        <div className="studio__copy">
          <p data-reveal style={d(0.1)}>
            Founded in {site.founded}, TheMineArch is an architecture and interior design studio delivering
            innovative planning and contemporary design. Every project is approached with creativity, precision and
            a deep understanding of our clients&apos; vision.
          </p>
          <p data-reveal style={d(0.2)}>
            We transform spaces into inspiring environments that tell a story — through light, material and
            proportion rather than ornament.
          </p>
          <ul className="principles">
            {principles.map((p, i) => (
              <li key={p} data-reveal style={d(0.1 + i * 0.08)}>
                <span>0{i + 1}</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container">
        <figure className="studio__image" data-reveal="img">
          <div className="parallax-wrap">
            <Image
              src="/images/about-bg.jpg"
              alt="The TheMineArch team reviewing drawings and models in the studio"
              fill
              sizes="(max-width: 768px) 100vw, 90vw"
              data-parallax="0.08"
            />
          </div>
          <figcaption>
            <span>Inside the studio</span>
            <span>Models · Drawings · Materials</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export function Services() {
  return (
    <section className="section services" id="services">
      <div className="container">
        <div className="section-head">
          <Label no="02">What we do</Label>
          <SplitWords as="h2" className="h2" text="Four disciplines. One vision." gold={['One', 'vision.']} />
        </div>
        <ul className="services__list">
          {services.map((s, i) => (
            <li key={s.title} className="service" data-reveal style={d(i * 0.08)}>
              <a href="#contact" className="service__row">
                <span className="service__no">{s.no}</span>
                <h3 className="service__title">
                  <span data-text={s.title}>{s.title}</span>
                </h3>
                <p className="service__text">{s.text}</p>
                <span className="service__tags">
                  {s.tags.map((t) => (
                    <em key={t}>{t}</em>
                  ))}
                </span>
                <span className="service__arrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8" /></svg>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Founder() {
  return (
    <section className="section founder" id="founder">
      <div className="container founder__grid">
        <div className="founder__mark" data-reveal="img" aria-hidden="true">
          <span className="founder__rj">RJ</span>
          <span className="founder__ring" />
          <span className="founder__est">Est. {site.founded}</span>
        </div>
        <div className="founder__body">
          <Label no="04">The Founder</Label>
          <blockquote>
            <SplitWords as="p" className="founder__quote" text={`“${founder.quote}”`} gold={['patience', '—']} />
          </blockquote>
          {founder.bio.map((p, i) => (
            <p key={i} className="founder__bio" data-reveal style={d(0.15 + i * 0.1)}>
              {p}
            </p>
          ))}
          <div className="founder__sign" data-reveal style={d(0.35)}>
            <span className="founder__name">{site.founder}</span>
            <span className="founder__role">{site.founderRole}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Stats() {
  return (
    <section className="stats" aria-label="Studio in numbers">
      <div className="container stats__grid">
        {stats.map((s, i) => (
          <div key={s.label} className="stat" data-reveal style={d(i * 0.1)}>
            <strong>
              <Counter value={s.value} suffix={s.suffix} />
            </strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section className="section process" id="process">
      <div className="container">
        <div className="section-head">
          <Label no="05">How we work</Label>
          <SplitWords as="h2" className="h2" text="From first sketch to final reveal." gold={['final', 'reveal.']} />
        </div>
        <ol className="process__steps" data-reveal>
          <span className="process__line" aria-hidden="true" />
          {process.map((p, i) => (
            <li key={p.title} style={d(0.2 + i * 0.15)}>
              <span className="process__dot" />
              <span className="process__no">Step 0{i + 1}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Journal() {
  return (
    <section className="section journal" id="journal">
      <div className="container">
        <div className="section-head section-head--row">
          <div>
            <Label no="06">Journal</Label>
            <SplitWords as="h2" className="h2" text="Notes from the studio." gold={['studio.']} />
          </div>
        </div>
        <div className="journal__grid">
          {journal.map((j, i) => (
            <article key={j.title} className="post" data-reveal style={d(i * 0.1)}>
              <a href="#journal" className="post__link" data-cursor="Read">
                <div className="post__img">
                  <Image src={j.image} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" />
                </div>
                <time>{j.date}</time>
                <h3>{j.title}</h3>
                <p>{j.text}</p>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer__top">
        <a href="#top"><Logo /></a>
        <nav aria-label="Footer">
          {nav.map((n) => (
            <a key={n.href} href={n.href}>{n.label}</a>
          ))}
        </nav>
        <div className="footer__social">
          {site.socials.map((s) => (
            <a key={s.label} href={s.href} aria-label={s.label}>{s.label}</a>
          ))}
        </div>
      </div>
      <div className="footer__word" data-reveal aria-hidden="true">
        <span>MineArch</span>
      </div>
      <div className="container footer__bottom">
        <span>© {year} {site.name}. All rights reserved.</span>
        <span>Founded by {site.founder} · Est. {site.founded}</span>
        <a href="#top" className="footer__top-link">Back to top ↑</a>
      </div>
    </footer>
  );
}
