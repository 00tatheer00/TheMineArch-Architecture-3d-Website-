import HeroCanvas from './HeroCanvas';
import { site } from '@/lib/content';

export default function Hero() {
  return (
    <section className="hero" id="top" aria-label="Introduction">
      <HeroCanvas />
      <div className="hero__vignette" aria-hidden="true" />

      <div className="hero__content container">
        <p className="hero__eyebrow intro" style={{ '--d': '0.05s' } as React.CSSProperties}>
          <span className="dot" /> {site.tagline} — Est. {site.founded}
        </p>
        <h1 className="hero__title">
          <span className="line"><span className="intro" style={{ '--d': '0.1s' } as React.CSSProperties}>Architecture</span></span>
          <span className="line"><span className="intro" style={{ '--d': '0.2s' } as React.CSSProperties}>&amp; interiors</span></span>
          <span className="line"><span className="intro gold" style={{ '--d': '0.3s' } as React.CSSProperties}>that endure.</span></span>
        </h1>
        <p className="hero__lead intro" style={{ '--d': '0.45s' } as React.CSSProperties}>
          TheMineArch is the studio of {site.founder} — designing homes, workplaces and landscapes with quiet
          luxury and precise detail since {site.founded}.
        </p>
        <div className="hero__ctas intro" style={{ '--d': '0.55s' } as React.CSSProperties}>
          <a href="#work" className="btn btn--gold">
            <span>View our work</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
          <a href="#contact" className="btn btn--ghost"><span>Start a project</span></a>
        </div>
      </div>

      <div className="hero__bottom container intro" style={{ '--d': '0.7s' } as React.CSSProperties}>
        <span>Founded by {site.founder}</span>
        <a href="#studio" className="hero__scroll" aria-label="Scroll to studio">
          <span className="hero__scroll-line" />
          Scroll
        </a>
        <span>Architecture · Interior · Landscape · Building</span>
      </div>
    </section>
  );
}
