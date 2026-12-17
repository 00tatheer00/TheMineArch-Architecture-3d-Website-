import { Fragment, type CSSProperties, type ReactNode } from 'react';

/** "by *light*," → by <em>light</em>,  (stars mark the serif-italic words; new lines are line breaks). */
export function rich(line: string): ReactNode {
  return line.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith('*') && part.endsWith('*') && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>,
  );
}

export const linesOf = (text: string) => text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

/** Section heading whose lines rise in one after another (uses the `.lines` reveal). */
export function SectionTitle({ text, className = 'h2' }: { text: string; className?: string }) {
  return (
    <h2 className={`${className} lines`} data-reveal>
      {linesOf(text).map((l, i) => (
        <span key={i}><span style={{ '--i': i } as CSSProperties}>{rich(l)}</span></span>
      ))}
    </h2>
  );
}
