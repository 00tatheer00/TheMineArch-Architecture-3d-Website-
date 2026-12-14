import { Fragment, type ElementType } from 'react';

/** Server-rendered word split; the reveal itself is a CSS transition triggered by [data-reveal]. */
export default function SplitWords({
  text,
  as: Tag = 'span',
  className = '',
  gold = [],
  delay = 0,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  gold?: string[];
  delay?: number;
}) {
  const words = text.split(' ');
  return (
    <Tag className={`split ${className}`} data-reveal="words">
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden="true">
            <span className={gold.includes(w) ? 'gold' : undefined} style={{ '--i': i + delay } as React.CSSProperties}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}
