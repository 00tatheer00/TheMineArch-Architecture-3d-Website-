'use client';

import { useEffect, useState } from 'react';
import Logo from './Logo';
import { nav, site } from '@/lib/content';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 300 && y > last + 2);
      if (y < last - 2) setHidden(false);
      last = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    const close = () => setOpen(false);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('ma:navigate', close);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('ma:navigate', close);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className={`nav${scrolled ? ' is-scrolled' : ''}${hidden && !open ? ' is-hidden' : ''}`}>
        <div className="nav__inner container intro" style={{ '--d': '0s' } as React.CSSProperties}>
          <a href="#top" aria-label="TheMineArch — home"><Logo /></a>
          <nav className="nav__links" aria-label="Primary">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="nav__link">
                <span data-text={n.label}>{n.label}</span>
              </a>
            ))}
          </nav>
          <a href="#contact" className="btn btn--small btn--gold nav__cta"><span>Let&apos;s talk</span></a>
          <button
            className={`nav__burger${open ? ' is-open' : ''}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <i /><i />
          </button>
        </div>
      </header>

      <div id="mobile-menu" className={`menu${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
        <nav className="menu__links container" aria-label="Mobile">
          {nav.map((n, i) => (
            <a key={n.href} href={n.href} style={{ '--i': i } as React.CSSProperties}>
              <small>0{i + 1}</small>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="menu__foot container">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <span>{site.phone}</span>
        </div>
      </div>
    </>
  );
}
