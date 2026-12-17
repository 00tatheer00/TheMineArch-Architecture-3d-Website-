'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from '@/lib/motion';
import { nav, site as base } from '@/lib/content';
import { useSite } from './SiteSettings';
import { TLink } from './Motion';

/** Falls back to UTC if the admin typed an unknown time zone. */
function validTz(tz: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return tz;
  } catch {
    return 'UTC';
  }
}

export default function Footer() {
  const site = useSite();
  const socials = site.socials.filter((s) => s.href && s.href !== '#');
  const [time, setTime] = useState('');
  const word = useRef<HTMLDivElement>(null);
  useInView(word, undefined, '0px');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: validTz(site.timezone) });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [site.timezone]);

  return (
    <footer className="footer rule">
      <div className="wrap">
        <div className="footer__top">
          <div className="footer__clock">
            <span className="label">Studio time · {site.city}</span>
            <strong suppressHydrationWarning>{time || '—:—'}</strong>
          </div>
          <div>
            <p className="footer__h">Navigate</p>
            <ul>{nav.map((n) => <li key={n.href}><TLink className="link-u" href={n.href}>{n.label}</TLink></li>)}</ul>
          </div>
          {socials.length > 0 && (
            <div>
              <p className="footer__h">Follow</p>
              <ul>{socials.map((s) => <li key={s.label}><a className="link-u" href={s.href} target="_blank" rel="noreferrer">{s.label}</a></li>)}</ul>
            </div>
          )}
          <div>
            <p className="footer__h">Enquiries</p>
            <ul>
              <li><a className="link-u" href={`mailto:${site.email}`}>{site.email}</a></li>
              <li><a className="link-u" href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone}</a></li>
              {site.whatsapp && <li><a className="link-u" href={`https://wa.me/${site.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp</a></li>}
            </ul>
          </div>
        </div>
      </div>
      <div ref={word} className="footer__word" aria-hidden="true">
        {[...'THE MINE'].map((ch, i) => (
          <span key={i} style={{ '--i': i } as React.CSSProperties}>{ch === ' ' ? '\u00a0' : ch}</span>
        ))}
        <span className="footer__a" style={{ '--i': 8 } as React.CSSProperties}>
          <svg viewBox="0 0 10 12"><path d="M0.9 12L5 0.9L9.1 12" fill="none" stroke="var(--brand-gold)" strokeWidth="0.7" /></svg>
        </span>
        {[...'RCH'].map((ch, i) => (
          <span key={`r${i}`} style={{ '--i': 9 + i } as React.CSSProperties}>{ch}</span>
        ))}
      </div>
      <div className="wrap">
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} TheMineArch. Founded by {site.founder}, {base.founded}.</span>
          <a href="#top" className="link-u">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
