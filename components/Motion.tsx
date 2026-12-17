'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Text that rolls up to a copy of itself on hover (the parent link/button is the hover target). */
export function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span data-t={children}>{children}</span>
    </span>
  );
}

/** Custom cursor (dot + ring, "View" bubble over projects) and magnetic buttons. Fine pointers only. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const html = document.documentElement;
    html.classList.add('has-cursor');
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.5, ease: 'power3' });
    let mag: HTMLElement | null = null;

    const move = (e: PointerEvent) => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      html.classList.add('cursor-on');
      if (mag) {
        const b = mag.getBoundingClientRect();
        gsap.to(mag, { x: (e.clientX - (b.left + b.width / 2)) * 0.3, y: (e.clientY - (b.top + b.height / 2)) * 0.4, duration: 0.6, ease: 'power3' });
      }
    };
    const over = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const v = t.closest<HTMLElement>('[data-cursor]');
      setLabel(v?.dataset.cursor ?? '');
      html.classList.toggle('cursor-link', !v && !!t.closest('a, button, label, [role="button"], input[type="range"]'));
      const m = t.closest<HTMLElement>('[data-magnetic]');
      if (m !== mag) {
        if (mag) gsap.to(mag, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' });
        mag = m;
      }
    };
    const leave = () => html.classList.remove('cursor-on');
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerleave', leave);
      html.classList.remove('has-cursor', 'cursor-on', 'cursor-link');
    };
  }, []);

  return (
    <div className={`cursor${label ? ' is-view' : ''}`} aria-hidden="true">
      <div ref={ring} className="cursor__ring"><span>{label}</span></div>
      <div ref={dot} className="cursor__dot" />
    </div>
  );
}

/** Page curtain: covers the screen, swaps the route underneath, then lifts away. */
export function Curtain() {
  const router = useRouter();
  const path = usePathname();
  const [state, setState] = useState<'idle' | 'cover' | 'reveal'>('idle');
  const [title, setTitle] = useState('');
  const pending = useRef<string | null>(null);
  const first = useRef(true);

  useEffect(() => {
    const go = (e: Event) => {
      const { href, title: t } = (e as CustomEvent<{ href: string; title?: string }>).detail;
      pending.current = href;
      setTitle(t ?? '');
      setState('cover');
      window.setTimeout(() => router.push(href, { scroll: false }), 700);
    };
    window.addEventListener('ma:go', go);
    return () => window.removeEventListener('ma:go', go);
  }, [router]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!pending.current) return;
    pending.current = null;
    // New page is in: jump to its top (or hash) under the curtain, then reveal.
    const t = window.setTimeout(() => {
      const hash = window.location.hash;
      const target = hash ? document.querySelector<HTMLElement>(hash) : null;
      const lenis = window.__lenis;
      if (lenis) {
        lenis.resize(); // the new page has a different height
        lenis.scrollTo(target ?? 0, { immediate: true, force: true });
      } else if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
      ScrollTrigger.refresh();
      setState('reveal');
      window.setTimeout(() => setState('idle'), 1000);
    }, 80);
    return () => window.clearTimeout(t);
  }, [path]);

  return (
    <div className={`curtain is-${state}`} aria-hidden="true">
      <div className="curtain__inner">
        <svg viewBox="0 0 40 52" fill="none">
          <path d="M3 50V24h6v26M14 50V11h6v39M25 50V2h6v48M35 50V18h3v32" stroke="currentColor" strokeWidth="2.4" />
        </svg>
        <span>{title || 'TheMineArch'}</span>
      </div>
    </div>
  );
}

/** Link that plays the page curtain. Hash links on the current page are left to smooth scroll. */
export function TLink({ href, title, className, children, ...rest }: { href: string; title?: string; className?: string; children: ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        const url = new URL(href, window.location.href);
        if (url.pathname === window.location.pathname) return;
        e.preventDefault();
        window.dispatchEvent(new Event('ma:navigate'));
        window.dispatchEvent(new CustomEvent('ma:go', { detail: { href, title } }));
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/** First visit in a session: logo draws, counter runs, panel lifts. Pure CSS; remembered per session. */
export function Preloader() {
  useEffect(() => {
    try {
      sessionStorage.setItem('ma-seen', '1');
    } catch {}
  }, []);
  return (
    <div className="preloader" aria-hidden="true">
      <div className="preloader__mark">
        <svg viewBox="0 0 40 52" fill="none">
          <path pathLength={1} d="M3 50V24h6v26M14 50V11h6v39M25 50V2h6v48M35 50V18h3v32" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        <p className="preloader__word"><span>The<em>Mine</em>Arch</span></p>
      </div>
      <span className="preloader__bar" />
    </div>
  );
}
