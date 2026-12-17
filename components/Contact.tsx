'use client';

import { useState } from 'react';
import { Roll } from './Motion';
import { useSite } from './SiteSettings';
import { Arrow } from './Icons';

const TYPES = ['Architecture', 'Interior', 'Landscape', 'Building'];

export default function Contact() {
  const site = useSite();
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
    <section className="section contact" id="contact">
      <div className="wrap contact__grid">
        <div>
          <span className="label" data-reveal><i /> Contact</span>
          <h2 className="display lines contact__title" data-reveal>
            <span><span>Let&apos;s design</span></span>
            <span><span style={{ '--i': 1 } as React.CSSProperties}>what&apos;s <em>next.</em></span></span>
          </h2>
          <a href={`mailto:${site.email}`} className="contact__mail" data-reveal data-magnetic>
            <span>{site.email}</span>
          </a>
          <dl className="contact__list" data-reveal>
            <div><dt>Phone</dt><dd><a className="link-u" href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone}</a></dd></div>
            {site.whatsapp && (
              <div><dt>WhatsApp</dt><dd><a className="link-u" href={`https://wa.me/${site.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">Message us</a></dd></div>
            )}
            <div><dt>Studio</dt><dd>{site.address}</dd></div>
          </dl>
        </div>
        <form className="form card" onSubmit={submit} data-reveal style={{ '--d': '0.1s' } as React.CSSProperties}>
          <p className="form__title">Start a project</p>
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
            <button type="submit" className="btn btn--solid" data-magnetic disabled={status === 'sending'}>
              <Roll>{status === 'sending' ? 'Sending…' : 'Send enquiry'}</Roll>
              <Arrow />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
