import type { ReactNode } from 'react';
import { visibleSocials, type Social } from '@/lib/types';

/** Monochrome brand glyphs (24×24), drawn to sit together at small sizes. */
const ICONS: Record<string, ReactNode> = {
  Instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </>
  ),
  LinkedIn: <path fill="currentColor" d="M4.5 9h3v10.5h-3zM6 4.2a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM9.6 9h2.9v1.45h.04c.4-.76 1.39-1.56 2.86-1.56 3.06 0 3.6 2 3.6 4.62v5.99h-3v-5.31c0-1.27-.02-2.9-1.77-2.9-1.77 0-2.04 1.38-2.04 2.8v5.41H9.6z" />,
  Behance: <path fill="currentColor" d="M9.1 11.6c.9-.43 1.4-1.1 1.4-2.13 0-2.03-1.5-2.52-3.25-2.52H2.5V17h4.9c1.83 0 3.56-.88 3.56-2.94 0-1.27-.6-2.2-1.86-2.46zM4.7 8.66h2.08c.8 0 1.52.22 1.52 1.15 0 .86-.56 1.2-1.35 1.2H4.7zm2.37 6.63H4.7v-2.76h2.42c.98 0 1.6.4 1.6 1.45 0 1.03-.74 1.31-1.65 1.31zM18.4 8.4h-4.1V7.4h4.1zm1.04 5.22c0-2.15-1.26-3.94-3.53-3.94-2.21 0-3.71 1.66-3.71 3.84 0 2.26 1.42 3.81 3.71 3.81 1.73 0 2.85-.78 3.39-2.44h-1.75c-.19.62-.97.95-1.58.95-1.17 0-1.78-.69-1.78-1.85h5.21c.01-.12.04-.24.04-.37zm-5.24-.9c.07-.95.7-1.55 1.66-1.55.99 0 1.49.58 1.58 1.55z" />,
  Facebook: <path fill="currentColor" d="M13.4 21v-7.6h2.56l.38-2.96H13.4V8.55c0-.86.24-1.44 1.47-1.44h1.57V4.46c-.27-.04-1.2-.12-2.29-.12-2.26 0-3.81 1.38-3.81 3.92v2.18H7.78v2.96h2.56V21z" />,
  YouTube: (
    <>
      <path fill="none" stroke="currentColor" strokeWidth="1.6" d="M21 8.3a2.6 2.6 0 0 0-1.83-1.84C17.55 6 12 6 12 6s-5.55 0-7.17.46A2.6 2.6 0 0 0 3 8.3 27 27 0 0 0 2.6 12a27 27 0 0 0 .4 3.7 2.6 2.6 0 0 0 1.83 1.84C6.45 18 12 18 12 18s5.55 0 7.17-.46A2.6 2.6 0 0 0 21 15.7a27 27 0 0 0 .4-3.7 27 27 0 0 0-.4-3.7z" />
      <path fill="currentColor" d="M10.2 14.6V9.4l4.5 2.6z" />
    </>
  ),
  Pinterest: <path fill="currentColor" d="M12.2 3C7.3 3 4.8 6.5 4.8 9.4c0 1.76.67 3.33 2.1 3.91.24.1.45 0 .52-.26l.21-.83c.07-.26.04-.35-.15-.57-.41-.49-.68-1.12-.68-2.02 0-2.6 1.95-4.93 5.07-4.93 2.76 0 4.28 1.69 4.28 3.94 0 2.96-1.31 5.46-3.26 5.46-1.08 0-1.88-.89-1.62-1.98.31-1.3.91-2.71.91-3.65 0-.84-.45-1.54-1.39-1.54-1.1 0-1.98 1.14-1.98 2.66 0 .97.33 1.63.33 1.63l-1.32 5.6c-.39 1.66-.06 3.7-.03 3.9.02.12.17.15.24.06.1-.13 1.4-1.74 1.84-3.34l.72-2.8c.35.68 1.39 1.28 2.5 1.28 3.28 0 5.51-2.99 5.51-7C19.4 5.88 16.82 3 12.2 3z" />,
  Fiverr: (
    <>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path fill="currentColor" d="M14.6 9.35h-3.2v-.42c0-.48.36-.7.84-.7h.66V6.6h-.86c-1.54 0-2.6.9-2.6 2.37v.38H8.4v1.6h1.04v4.85h1.96v-4.85h1.24v4.85h1.96zM13.6 8.1a1.04 1.04 0 1 0 2.08 0 1.04 1.04 0 0 0-2.08 0z" />
    </>
  ),
  Upwork: <path fill="currentColor" d="M17.47 6.62c-2.2 0-3.9 1.43-4.6 3.75-1.06-1.6-1.86-3.53-2.33-5.15H8.13v6.22c0 1.23-1 2.23-2.23 2.23S3.67 12.67 3.67 11.44V5.22H1.26v6.22a4.63 4.63 0 0 0 4.64 4.66c2.56 0 4.64-2.08 4.64-4.66v-1.04c.47.98 1.04 1.97 1.73 2.84l-1.47 6.9h2.47l1.07-5.01c.94.6 2.02.98 3.13.98 2.65 0 4.81-2.16 4.81-4.84 0-2.68-2.16-4.65-4.81-4.65zm0 7.08c-.97 0-1.95-.42-2.76-1.1l.25-.97v-.04c.17-1.05.76-2.8 2.51-2.8a2.46 2.46 0 0 1 0 4.91z" />,
};

export function SocialIcon({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="si">
      {ICONS[label] ?? <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />}
    </svg>
  );
}

/** Row (or column) of round icons: a link when the admin has added a URL, otherwise a quiet placeholder. */
export function SocialLinks({ socials, className = 'socials' }: { socials: Social[]; className?: string }) {
  const list = visibleSocials(socials);
  if (!list.length) return null;
  return (
    <ul className={className}>
      {list.map((s) =>
        s.href && s.href !== '#' ? (
          <li key={s.label}>
            <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label} data-magnetic>
              <SocialIcon label={s.label} />
            </a>
          </li>
        ) : (
          <li key={s.label}>
            <span className="is-soon" title={`${s.label} — coming soon`} aria-hidden="true">
              <SocialIcon label={s.label} />
            </span>
          </li>
        ),
      )}
    </ul>
  );
}
