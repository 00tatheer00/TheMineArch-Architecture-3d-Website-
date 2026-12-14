export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`logo ${className}`}>
      <svg className="logo__mark" viewBox="0 0 48 64" fill="none" aria-hidden="true">
        <path d="M4 62V30h8v32M16 62V14h8v48M28 62V2h8v60M40 62V22h4v40" stroke="currentColor" strokeWidth="2.2" />
      </svg>
      <span className="logo__word">
        <small>The</small>
        <b>MineArch</b>
      </span>
    </span>
  );
}
