'use client';

import Image from 'next/image';
import { useState } from 'react';
import { site } from '@/lib/content';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function Contact() {
  const [status, setStatus] = useState<Status>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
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
      <div className="contact__bg" aria-hidden="true">
        <Image src="/images/contact-bg.jpg" alt="" fill sizes="100vw" data-parallax="0.12" />
      </div>
      <div className="container contact__grid">
        <div>
          <p className="label" data-reveal><span>(07)</span> Contact</p>
          <h2 className="h2 contact__title" data-reveal>
            Let&apos;s build something <span className="gold">that lasts.</span>
          </h2>
          <p className="contact__lead" data-reveal>
            Tell us about your space. We&apos;ll grab a coffee and start the conversation.
          </p>
          <dl className="contact__details" data-reveal>
            <div><dt>Studio</dt><dd>{site.address.join(', ')}</dd></div>
            <div><dt>Phone</dt><dd><a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone}</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
          </dl>
        </div>

        <form className="form" onSubmit={onSubmit} data-reveal>
          <div className="field">
            <input id="name" name="name" required autoComplete="name" placeholder=" " />
            <label htmlFor="name">Your name</label>
          </div>
          <div className="field">
            <input id="email" name="email" type="email" required autoComplete="email" placeholder=" " />
            <label htmlFor="email">Email address</label>
          </div>
          <div className="field">
            <select id="service" name="service" defaultValue="Interior">
              <option>Architecture</option>
              <option>Interior</option>
              <option>Landscape</option>
              <option>Building</option>
            </select>
            <label htmlFor="service" className="is-fixed">I&apos;m interested in</label>
          </div>
          <div className="field">
            <textarea id="message" name="message" rows={4} required placeholder=" " />
            <label htmlFor="message">Tell us about your project</label>
          </div>
          <button type="submit" className="btn btn--gold btn--block" disabled={status === 'sending'}>
            <span>{status === 'sending' ? 'Sending…' : 'Send message'}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
          <p className="form__status" role="status" aria-live="polite">
            {status === 'sent' && 'Thank you — we’ll be in touch within two working days.'}
            {status === 'error' && `Something went wrong. Please email us at ${site.email}.`}
          </p>
        </form>
      </div>
    </section>
  );
}
