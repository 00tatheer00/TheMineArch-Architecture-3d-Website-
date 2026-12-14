// Pure-CSS intro: no JS needed to run or dismiss it, so it can never block the page.
export default function Preloader() {
  return (
    <div className="preloader" aria-hidden="true">
      <div className="preloader__inner">
        <svg className="preloader__mark" viewBox="0 0 48 64" fill="none">
          <path d="M4 62V30h8v32M16 62V14h8v48M28 62V2h8v60M40 62V22h4v40" stroke="currentColor" strokeWidth="1.5" pathLength={1} />
        </svg>
        <div className="preloader__word">
          <span>The</span>
          <strong>MineArch</strong>
        </div>
        <div className="preloader__bar"><i /></div>
      </div>
    </div>
  );
}
