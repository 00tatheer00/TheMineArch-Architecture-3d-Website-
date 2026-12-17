/**
 * TheMineArch brand: three buildings in line (the right one in gold) and the wordmark
 * "THE MINEΛRCH" with the A drawn as a gold chevron. Vector, so it stays sharp at any size;
 * the line colour follows the text colour (light on photos, dark on paper) and the gold stays gold.
 */

/** The building mark, traced from the studio's logo (175 × 260 units). */
export function LogoMark({ className = 'logo__mark', draw = false }: { className?: string; draw?: boolean }) {
  const p = draw ? { pathLength: 1 } : {};
  return (
    <svg className={className} viewBox="0 0 175 260" fill="none" aria-hidden="true" strokeWidth="8.5" strokeLinejoin="miter" strokeMiterlimit="10">
      <path {...p} d="M11 256V152L51 128" stroke="currentColor" />
      <path {...p} d="M67 256V48L125 10V65" stroke="currentColor" />
      <path {...p} d="M105 256V66L164 106V256" stroke="var(--brand-gold)" />
    </svg>
  );
}

/** The A of the wordmark: a gold chevron without a crossbar. */
function Chevron() {
  return (
    <svg className="wm__a" viewBox="0 0 10 12" aria-hidden="true">
      <path d="M0.9 12L5 0.9L9.1 12" fill="none" stroke="var(--brand-gold)" strokeWidth="1.25" />
    </svg>
  );
}

export function Wordmark({ className = 'wm' }: { className?: string }) {
  return (
    <span className={className} aria-label="The MineArch">
      <span aria-hidden="true">THE MINE</span>
      <Chevron />
      <span aria-hidden="true">RCH</span>
    </span>
  );
}

export default function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <Wordmark />
    </span>
  );
}
