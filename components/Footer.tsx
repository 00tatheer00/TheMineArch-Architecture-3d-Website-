'use client';

import { useEffect, useState } from 'react';
import { nav, site } from '@/lib/content';

export default function Footer() {
  const [time, setTime] = useState('');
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
            <ul>{nav.map((n) => <li key={n.href}><a className="link-u" href={n.href}>{n.label}</a></li>)}</ul>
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
      <div className="footer__word" aria-hidden="true">The<em>Mine</em>Arch</div>
      <div className="wrap">
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} TheMineArch. Founded by {site.founder}, {site.founded}.</span>
          <a href="#top" className="link-u">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
