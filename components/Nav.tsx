'use client';

import { useEffect, useState } from 'react';
import Logo from './Logo';
import DayNight from './DayNight';
import { Arrow } from './Icons';
import { Roll, TLink } from './Motion';
import { nav } from '@/lib/content';
import { useSite } from './SiteSettings';
import { SocialLinks } from './Social';

export default function Nav() {
  const site = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  // Highlight the section in view (home page only — elsewhere the targets don't exist).
  useEffect(() => {
    const els = nav.map((n) => document.getElementById(n.href.split('#')[1])).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`/#${e.target.id}`);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    const top = () => window.scrollY < window.innerHeight * 0.5 && setActive('');
    window.addEventListener('scroll', top, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', top);
    };
  }, []);

  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 30);
      if (y > 400 && y > last + 4) setHidden(true);
      else if (y < last - 4 || y < 400) setHidden(false);
      last = y;
      ticking = false;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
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
        <div className="nav__inner intro-in">
          <TLink href="/#top" aria-label="TheMineArch — home"><Logo /></TLink>
          <nav className="nav__links" aria-label="Primary">
            {nav.map((n) => (
              <TLink key={n.href} href={n.href} className={active === n.href ? 'is-active' : undefined} aria-current={active === n.href ? 'location' : undefined}>
                <Roll>{n.label}</Roll>
              </TLink>
            ))}
          </nav>
          <div className="nav__right">
            <DayNight />
            <TLink href="/#contact" className="btn btn--solid" data-magnetic><Roll>Start a project</Roll><Arrow /></TLink>
            <button
              className={`burger${open ? ' is-open' : ''}`}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="menu"
              onClick={() => setOpen((o) => !o)}
            >
              <i /><i />
            </button>
          </div>
        </div>
      </header>
      <div id="menu" className={`menu${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
        <div className="wrap">
          <nav aria-label="Mobile">
            {nav.map((n, i) => (
              <TLink key={n.href} href={n.href} style={{ '--i': i } as React.CSSProperties}>
                {n.label}
                <small>0{i + 1}</small>
              </TLink>
            ))}
          </nav>
          <div className="menu__foot">
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <span>{site.phone}</span>
          </div>
          <SocialLinks socials={site.socials} className="socials socials--menu" />
        </div>
      </div>
    </>
  );
}
