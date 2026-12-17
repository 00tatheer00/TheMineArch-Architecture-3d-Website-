'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from '@/lib/motion';
import { nav, site } from '@/lib/content';
import { TLink } from './Motion';

export default function Footer() {
  const [time, setTime] = useState('');
  const word = useRef<HTMLDivElement>(null);
  useInView(word, undefined, '0px');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: site.timezone });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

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
          <div>
            <p className="footer__h">Follow</p>
            <ul>{site.socials.map((s) => <li key={s.label}><a className="link-u" href={s.href}>{s.label}</a></li>)}</ul>
          </div>
          <div>
            <p className="footer__h">Enquiries</p>
            <ul>
              <li><a className="link-u" href={`mailto:${site.email}`}>{site.email}</a></li>
              <li>{site.phone}</li>
            </ul>
          </div>
        </div>
      </div>
      <div ref={word} className="footer__word" aria-hidden="true">
        {'The|Mine|Arch'.split('|').map((part, k) =>
          [...part].map((ch, i) => {
            const n = k * 3 + i;
            const span = <span key={`${k}${i}`} style={{ '--i': n } as React.CSSProperties}>{ch}</span>;
            return k === 1 ? <em key={`${k}${i}`} style={{ '--i': n } as React.CSSProperties}>{ch}</em> : span;
          }),
        )}
      </div>
      <div className="wrap">
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} TheMineArch. Founded by {site.founder}, {site.founded}.</span>
          <a href="#top" className="link-u">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
