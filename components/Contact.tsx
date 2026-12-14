'use client';

import { useState } from 'react';
import { site } from '@/lib/content';
import { Arrow } from './Icons';

const TYPES = ['Architecture', 'Interior', 'Landscape', 'Building'];

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(data), services: data.getAll('services') }),
      });
      if (!res.ok) throw new Error();
      setStatus('sent');
      form.reset();
    } catch {
      setStatus('error');
    }
  }

  return (
    <section className="section rule" id="contact">
      <div className="wrap contact__grid">
        <div>
          <span className="label" data-reveal><i /> Contact</span>
          <h2 className="display lines" data-reveal style={{ marginTop: 24 }}>
            <span><span>Let&apos;s design</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}>what&apos;s <em>next.</em></span></span>
          </h2>
          <dl className="contact__list" data-reveal>
            <div><dt>Email</dt><dd><a className="link-u" href={`mailto:${site.email}`}>{site.email}</a></dd></div>
            <div><dt>Phone</dt><dd><a className="link-u" href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone}</a></dd></div>
            <div><dt>Studio</dt><dd>{site.address}</dd></div>
          </dl>
        </div>
        <form className="form" onSubmit={submit} data-reveal style={{ '--d': '0.1s' } as React.CSSProperties}>
          <div className="form__two">
            <div className="field">
              <input id="name" name="name" required autoComplete="name" placeholder=" " />
              <label htmlFor="name">Name</label>
            </div>
            <div className="field">
              <input id="email" name="email" type="email" required autoComplete="email" placeholder=" " />
              <label htmlFor="email">Email</label>
            </div>
          </div>
          <p className="form__q">What can we help with?</p>
          <div className="form__chips">
            {TYPES.map((t) => (
              <span key={t}>
                <input type="checkbox" id={`s-${t}`} name="services" value={t} />
                <label htmlFor={`s-${t}`}>{t}</label>
              </span>
            ))}
          </div>
          <div className="field">
            <textarea id="message" name="message" rows={4} required placeholder=" " />
            <label htmlFor="message">Tell us about your site or space</label>
          </div>
          <div className="form__foot">
            <p className="form__status" role="status" aria-live="polite">
              {status === 'sent' && 'Thank you — we’ll reply within two working days.'}
              {status === 'error' && `Something went wrong — please email ${site.email}.`}
            </p>
            <button type="submit" className="btn btn--solid" disabled={status === 'sending'}>
              <span>{status === 'sending' ? 'Sending…' : 'Send enquiry'}</span>
              <Arrow />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
