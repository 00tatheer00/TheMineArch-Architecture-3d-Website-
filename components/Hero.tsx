'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setMode } from '@/lib/theme';
import { prefersReduced } from '@/lib/motion';
import type { HeroSlide } from '@/lib/types';
import { Arrow, Moon, Sun } from './Icons';
import { Roll } from './Motion';
import { site as base } from '@/lib/content';
import { useSite } from './SiteSettings';

gsap.registerPlugin(ScrollTrigger);

const d = (s: number) => ({ '--d': `${s}s` }) as React.CSSProperties;
const SLIDE_MS = 7000;
const SIZES = '(max-aspect-ratio: 1/1) 170vh, 106vw';
const pad = (n: number) => String(n).padStart(2, '0');

/** One slide = the same view three times: day, blue hour (day photo, dimmed and cooled) and night. */
function Slide({ s, state, first }: { s: HeroSlide; state: 'active' | 'leaving' | 'idle'; first: boolean }) {
  const later = first ? ({ loading: 'eager', fetchPriority: 'low' } as const) : ({ loading: 'eager' } as const);
  return (
    <div className={`slide is-${state}`}>
      <div className="slide__zoom">
        <Image className="photo__img" src={s.day} alt="" fill sizes={SIZES} quality={72} {...(first ? { preload: true, fetchPriority: 'high' as const } : { loading: 'eager' as const })} />
        <div className="photo__dusk">
          <Image className="photo__img photo__img--dim" src={s.day} alt="" fill sizes={SIZES} quality={72} {...later} />
        </div>
        <div className={`photo__night${s.night ? '' : ' is-fallback'}`}>
          <Image className={`photo__img${s.night ? '' : ' photo__img--dark'}`} src={s.night ?? s.day} alt="" fill sizes={SIZES} quality={72} {...later} />
        </div>
      </div>
    </div>
  );
}

export default function Hero({ slides }: { slides: HeroSlide[] }) {
  const site = useSite();
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([0]));
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const many = count > 1;

  const go = useCallback(
    (to: number) => {
      if (!many) return;
      const next = (to + count) % count;
      setIndex((cur) => {
        if (cur === next) return cur;
        setLeaving(cur);
        return next;
      });
      // The target and the one after it are loaded ahead of time.
      setMounted((m) => new Set([...m, next, (next + 1) % count]));
    },
    [count, many],
  );

  // The outgoing slide stays underneath until the incoming one has faded in.
  useEffect(() => {
    if (leaving === null) return;
    const t = setTimeout(() => setLeaving(null), 1400);
    return () => clearTimeout(t);
  }, [leaving, index]);

  // The second slide loads after the page has finished loading (never competes with the first paint).
  useEffect(() => {
    if (!many) return;
    const add = () => setMounted((m) => new Set([...m, 1]));
    if (document.readyState === 'complete') add();
    else window.addEventListener('load', add, { once: true });
    return () => window.removeEventListener('load', add);
  }, [many]);

  // Autoplay follows the progress bar (its animation pauses off screen and in a background tab),
  // so the bar and the slide change can never drift apart. Off with reduced motion.
  const [auto, setAuto] = useState(true);
  useEffect(() => setAuto(!prefersReduced()), []);

  useEffect(() => {
    const el = root.current;
    if (!el || !many) return;
    let visible = true;
    const sync = () => setPaused(!visible || document.hidden);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [many]);

  // Swipe on touch screens.
  useEffect(() => {
    const el = root.current;
    if (!el || !many) return;
    let x0 = 0, y0 = 0, on = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      x0 = e.clientX;
      y0 = e.clientY;
      on = true;
    };
    const up = (e: PointerEvent) => {
      if (!on) return;
      on = false;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(index + (dx < 0 ? 1 : -1));
    };
    const cancel = () => (on = false);
    el.addEventListener('pointerdown', down, { passive: true });
    el.addEventListener('pointerup', up, { passive: true });
    el.addEventListener('pointercancel', cancel);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', cancel);
    };
  }, [go, index, many]);

  // Scroll + pointer parallax, and the light nav over the photo.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    document.documentElement.classList.add('has-hero');
    if (prefersReduced()) return () => document.documentElement.classList.remove('has-hero');
    const ctx = gsap.context(() => {
      const st = { trigger: el, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.photo__par', { yPercent: 12, scale: 1.08, ease: 'none', scrollTrigger: st });
      gsap.to('.hero__ui', { yPercent: -10, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '75% top' } });
    }, el);
    let off = () => {};
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const tilt = el.querySelector('.photo__tilt');
      const x = gsap.quickTo(tilt, 'x', { duration: 1.4, ease: 'power3' });
      const y = gsap.quickTo(tilt, 'y', { duration: 1.4, ease: 'power3' });
      const move = (e: PointerEvent) => {
        x((0.5 - e.clientX / window.innerWidth) * 28);
        y((0.5 - e.clientY / window.innerHeight) * 16);
      };
      el.addEventListener('pointermove', move);
      off = () => el.removeEventListener('pointermove', move);
    }
    return () => {
      off();
      ctx.revert();
      document.documentElement.classList.remove('has-hero');
    };
  }, []);

  const cur = slides[index] ?? slides[0];

  return (
    <section
      ref={root}
      className={`hero${paused ? ' is-paused' : ''}${auto ? '' : ' no-auto'}`}
      id="top"
      aria-roledescription={many ? 'carousel' : undefined}
      aria-label="TheMineArch — selected spaces by day and by night"
    >
      <div className="photo" aria-hidden="true">
        <div className="photo__par">
          <div className="photo__tilt">
            {slides.map((s, i) =>
              mounted.has(i) ? (
                <Slide key={s.id ?? s.day} s={s} first={i === 0} state={i === index ? 'active' : i === leaving ? 'leaving' : 'idle'} />
              ) : null,
            )}
          </div>
        </div>
        <div className="photo__glow" />
        <div className="photo__sweep" />
        <div className="photo__shade" />
      </div>

      <div className="hero__ui wrap">
        <div className="hero__meta intro-in" style={d(0.3)}>
          <span className="label"><i /> Architecture &amp; Interiors — Est. {base.founded}</span>
          <span className="label hero__coords">{site.city}</span>
        </div>

        <div className="hero__title">
          <h1 className="display">
            <span className="intro-line"><span style={d(0.15)}>Spaces shaped</span></span>
            <span className="intro-line"><span style={d(0.27)}>by <em>light</em>,</span></span>
            <span className="intro-line"><span style={d(0.39)}>built to <em>last.</em></span></span>
          </h1>
          <div className="hero__sub intro-in" style={d(0.7)}>
            <p>Architecture and interiors by {site.founder}, since {base.founded}.</p>
            <a href="#work" className="btn btn--light" data-magnetic><Roll>Explore our work</Roll><Arrow /></a>
          </div>
        </div>

        <div className="hero__side intro-in" style={d(0.9)}>
          {(many || cur?.title) && (
            <div className="carousel">
              <div className="carousel__info" key={index} aria-live="polite">
                <span className="carousel__count">{pad(index + 1)}<i>/ {pad(count)}</i></span>
                <span className="carousel__text">
                  <strong>{cur?.title}</strong>
                  {cur?.caption && <span>{cur.caption}</span>}
                </span>
              </div>
              {many && (
                <div className="carousel__nav">
                  <div className="carousel__bars" role="group" aria-label="Slides">
                    {slides.map((s, i) => (
                      <button
                        key={s.id ?? s.day}
                        aria-current={i === index}
                        aria-label={`Slide ${i + 1}: ${s.title}`}
                        className={`bar${i === index ? ' is-on' : ''}${i < index ? ' is-done' : ''}`}
                        onClick={() => go(i)}
                      >
                        <i style={{ animationDuration: `${SLIDE_MS}ms` }} onAnimationEnd={() => auto && i === index && go(index + 1)} />
                      </button>
                    ))}
                  </div>
                  <button className="carousel__btn carousel__btn--prev" aria-label="Previous slide" onClick={() => go(index - 1)}><Arrow /></button>
                  <button className="carousel__btn" aria-label="Next slide" onClick={() => go(index + 1)}><Arrow /></button>
                </div>
              )}
            </div>
          )}
          <div className="render-ctl">
            <div className="render-ctl__top">
              <span className="label">Render</span>
              <span className="render-ctl__time">
                <span className="when-day">14:00</span>
                <span className="when-night">21:30</span>
              </span>
            </div>
            <div className="seg" role="group" aria-label="Day or night render">
              <button onClick={() => setMode('day')}><Sun /> Day</button>
              <button onClick={() => setMode('night')}><Moon /> Night</button>
            </div>
          </div>
        </div>
      </div>
      <div className="hero__scroll intro-in" style={d(1.1)} aria-hidden="true"><span /></div>
    </section>
  );
}
