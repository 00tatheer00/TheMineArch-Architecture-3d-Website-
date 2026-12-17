/**
 * Hero illustration: a contemporary villa drawn in 2D (SVG). Three stacked layers (back / house / front)
 * so parallax only moves composited layers. Every colour is a CSS variable, so Day ↔ Night is one smooth
 * colour transition, and lights switch on window by window. Shapes with class "d" draw themselves on load.
 */
import type { CSSProperties } from 'react';

const VB = '0 -150 1900 1150';
const r = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const o = (s: number) => ({ '--o': s }) as CSSProperties;
const wd = (s: number) => ({ '--wd': `${s}s` }) as CSSProperties;

/** Deterministic pseudo-random so server and client render the same scene. */
function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function Tree({ x, base, h, s = 1, k = 0 }: { x: number; base: number; h: number; s?: number; k?: number }) {
  const rand = rng(97 + k * 13);
  const top = base - h;
  const blobs = Array.from({ length: 9 }, () => ({
    cx: x + (rand() - 0.5) * 150 * s,
    cy: top + 40 * s + (rand() - 0.5) * 70 * s,
    rx: (46 + rand() * 30) * s,
    ry: (34 + rand() * 20) * s,
  }));
  return (
    <g className="tree" style={{ transformOrigin: `${x}px ${base}px`, animationDelay: `${-k * 1.7}s` }}>
      <path
        className="d tree__trunk"
        pathLength={1}
        style={o(0.5)}
        d={`M${x - 7 * s} ${base} C${x - 6 * s} ${base - h * 0.4} ${x - 16 * s} ${base - h * 0.62} ${x - 40 * s} ${top + 60 * s}
            L${x - 34 * s} ${top + 54 * s} C${x - 8 * s} ${base - h * 0.62} ${x + 2 * s} ${base - h * 0.5} ${x + 4 * s} ${base - h * 0.58}
            C${x + 14 * s} ${base - h * 0.7} ${x + 30 * s} ${top + 70 * s} ${x + 46 * s} ${top + 50 * s}
            L${x + 52 * s} ${top + 56 * s} C${x + 30 * s} ${top + 90 * s} ${x + 12 * s} ${base - h * 0.4} ${x + 7 * s} ${base} Z`}
      />
      <g className="tree__crown f" style={o(1.5)}>
        {blobs.map((b, i) => (
          <ellipse key={i} cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} className="leaf" />
        ))}
        {blobs.slice(0, 6).map((b, i) => (
          <ellipse key={`h${i}`} cx={b.cx - 10 * s} cy={b.cy - 12 * s} rx={b.rx * 0.62} ry={b.ry * 0.5} className="leaf leaf--hi" />
        ))}
      </g>
    </g>
  );
}

function Cypress({ x, base, h, k = 0 }: { x: number; base: number; h: number; k?: number }) {
  return (
    <g className="tree tree--slow" style={{ transformOrigin: `${x}px ${base}px`, animationDelay: `${-k * 2.3}s` }}>
      <path className="d tree__trunk" pathLength={1} style={o(0.6)} d={r(x - 3, base - 30, 6, 30)} />
      <path
        className="leaf f"
        style={o(1.6)}
        d={`M${x} ${base - h} C${x + 30} ${base - h * 0.7} ${x + 30} ${base - 60} ${x + 12} ${base - 26} L${x - 12} ${base - 26}
            C${x - 30} ${base - 60} ${x - 30} ${base - h * 0.7} ${x} ${base - h} Z`}
      />
      <path className="leaf leaf--hi f" style={o(1.7)} d={`M${x - 4} ${base - h + 30} C${x - 20} ${base - h * 0.6} ${x - 18} ${base - 90} ${x - 8} ${base - 50} C${x - 4} ${base - 120} ${x - 2} ${base - h * 0.6} ${x - 4} ${base - h + 30}Z`} />
    </g>
  );
}

/** One glazed bay: dark glass by day, warm room by night (lights come on per bay via --wd). */
function Bay({ x, y, w, h, delay, children }: { x: number; y: number; w: number; h: number; delay: number; children?: React.ReactNode }) {
  return (
    <g>
      <path d={r(x, y, w, h)} className="room" />
      <path d={r(x, y, w, h)} className="lit" style={wd(delay)} />
      {children}
      <path d={r(x, y, w, h)} className="refl" />
    </g>
  );
}

export function SceneBack() {
  return (
    <svg className="layer layer--back" viewBox={VB} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <path className="hill1 f" style={o(0.9)} d="M-1600 760C-900 700 -300 740 0 770C180 712 360 730 560 712S900 662 1100 690S1500 648 1800 700S2000 690 2100 700V830H-1600Z" />
      <path className="hill2 f" style={o(1.1)} d="M-1600 790C-1000 770 -400 780 0 792C150 764 300 772 430 766S700 742 860 760S1300 744 1500 754S1700 734 1800 748S2000 744 2100 750V840H-1600Z" />
      <g className="far f" style={o(1.2)}>
        {[
          [880, 760, 36], [930, 744, 48], [996, 752, 40], [1050, 760, 30], [1640, 752, 40], [1700, 736, 54], [1770, 750, 44],
          [420, 772, 26], [470, 764, 34], [520, 772, 24],
        ].map(([cx, cy, rr], i) => (
          <circle key={i} cx={cx} cy={cy} r={rr} />
        ))}
      </g>
      <path className="lawn f" style={o(0.8)} d={r(-1600, 798, 3800, 500)} />
      {/* garden wall + path */}
      <path className="d concrete2" pathLength={1} style={o(0.3)} d={r(760, 758, 236, 42)} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} className="d stone" pathLength={1} style={o(0.4 + i * 0.06)} d={r(640 + i * 66 - i * 10, 836 + i * 26, 64 - i * 2, 12 + i * 2)} />
      ))}
      <Tree x={905} base={800} h={250} s={1} k={0} />
      <Cypress x={1792} base={800} h={300} k={1} />
      <Cypress x={1745} base={800} h={240} k={2} />
    </svg>
  );
}

export function SceneHouse({ v }: { v: 'd' | 'n' }) {
  const fins = Array.from({ length: 22 }, (_, i) => 1094 + i * 15.2);
  return (
    <svg className="layer layer--house" viewBox={VB} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="g-refl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.56" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id="g-lit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffdca4" />
          <stop offset="1" stopColor="#e9a25a" />
        </linearGradient>
        <linearGradient id={`g-water-${v}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--water-a)' }} />
          <stop offset="1" style={{ stopColor: 'var(--water-b)' }} />
        </linearGradient>
        <radialGradient id="g-pool" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#8af4ff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#1aa6c4" stopOpacity="0.5" />
        </radialGradient>
        <radialGradient id="g-spill" cx="0.5" cy="0" r="0.75">
          <stop offset="0" stopColor="#ffc27a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffc27a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe2b0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe2b0" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="g-dot" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff4d8" />
          <stop offset="0.25" stopColor="#ffd08a" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffb760" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* light spilling from the living room onto the lawn (night) */}
      <ellipse className="night-only" cx="1370" cy="826" rx="300" ry="46" fill="url(#g-spill)" />

      {/* ---------- ground floor ---------- */}
      <path className="d stone" pathLength={1} style={o(0)} d={r(980, 798, 806, 14)} />
      <path className="d concrete" pathLength={1} style={o(0.1)} d={r(1000, 652, 160, 146)} />
      {Array.from({ length: 11 }, (_, i) => (
        <path key={i} className="board" d={`M1000 ${664 + i * 12.4}h160`} />
      ))}
      <Bay x={1160} y={656} w={420} h={142} delay={0.15}>
        {/* living: art, sofa, lamp, dining with pendants, plant */}
        <path className="art" d={r(1196, 690, 62, 44)} />
        <path className="furn" d="M1186 772h128v-20c0-8 -6-12 -14-12h-100c-8 0-14 4-14 12z M1192 772v8h6v-8z M1302 772v8h6v-8z" />
        <path className="furn" d="M1238 784h40v-4h-40z" />
        <path className="furn" d="M1336 712v80h2v-80z" />
        <path className="lamp" d="M1326 698h22l-5 16h-12z" />
        <path className="furn" d="M1404 768h104v4h-104z M1410 772v24h3v-24z M1498 772v24h3v-24z" />
        <path className="furn" d="M1418 760h10v8h-10z M1446 760h10v8h-10z M1474 760h10v8h-10z" />
        {[1424, 1456, 1488].map((px) => (
          <g key={px}>
            <path className="cord" d={`M${px} 656v44`} />
            <path className="lamp" d={`M${px - 9} 708a9 9 0 0 1 18 0z`} />
          </g>
        ))}
        <path className="furn" d="M1536 796h22l-3-18h-16z" />
        <path className="leafy" d="M1547 778c-20-10-26-34-14-52 4 18 10 30 14 52z M1547 778c18-12 24-34 10-54-2 20-6 32-10 54z M1547 778c-2-22 2-44 0-66 8 22 6 44 0 66z" />
      </Bay>
      {[1244, 1328, 1412, 1496].map((mx) => (
        <path key={mx} className="d mull" pathLength={1} style={o(0.6)} d={r(mx, 656, 3, 142)} />
      ))}
      <path className="d frame-line" pathLength={1} style={o(0.5)} d={r(1159, 655, 422, 144)} />
      <path className="d concrete" pathLength={1} style={o(0.2)} d={r(1580, 652, 16, 146)} />

      {/* ---------- floor slab + cantilevered upper volume ---------- */}
      <path className="d slab" pathLength={1} style={o(0.15)} d={r(990, 636, 796, 18)} />
      <path className="d concrete" pathLength={1} style={o(0.25)} d={r(1080, 522, 704, 116)} />
      <Bay x={1092} y={534} w={334} h={96} delay={0.9}>
        <path className="furn" d="M1150 630v-40h3v40z M1290 630v-52h3v52z" />
      </Bay>
      {fins.map((fx, i) => (
        <path key={fx} className="d wood" pathLength={1} style={o(0.7 + i * 0.012)} d={r(fx, 534, 8, 96)} />
      ))}
      <Bay x={1434} y={534} w={338} h={96} delay={0.55}>
        <path className="art" d={r(1480, 556, 46, 30)} />
        <path className="furn" d="M1462 630v-26h150v26z M1462 604v-20h6v20z" />
        <path className="sheet" d="M1470 604h140v-10h-140z" />
        <path className="furn" d="M1626 630v-18h20v18z" />
        <path className="lamp" d="M1630 604h12l-3-10h-6z" />
        <path className="curtain" d="M1716 534h50v96h-50z" />
      </Bay>
      {[1518, 1602, 1686].map((mx) => (
        <path key={mx} className="d mull" pathLength={1} style={o(0.8)} d={r(mx, 534, 3, 96)} />
      ))}
      <path className="d slab" pathLength={1} style={o(0.05)} d={r(1062, 504, 740, 20)} />
      <path className="roof-shadow" d={r(1080, 524, 704, 5)} />

      {/* soffit downlights over the terrace */}
      {[1630, 1690, 1750].map((lx) => (
        <g key={lx}>
          <path className="night-only cone" d={`M${lx - 4} 654L${lx - 34} 798H${lx + 34}L${lx + 4} 654Z`} fill="url(#g-cone)" />
          <circle className="night-only" cx={lx} cy={655} r={7} fill="url(#g-dot)" />
        </g>
      ))}

      {/* terrace: deck + loungers under the cantilever */}
      <path className="d wood2" pathLength={1} style={o(0.35)} d={r(1596, 790, 190, 10)} />
      {[1616, 1694].map((lx) => (
        <path key={lx} className="d furn-out" pathLength={1} style={o(0.9)} d={`M${lx} 790v-10h44l18-14 3 3-16 13v8z`} />
      ))}

      {/* ---------- pool ---------- */}
      <path className="d stone" pathLength={1} style={o(0.45)} d={r(1006, 828, 640, 64)} />
      <path className="water" d={r(1018, 836, 616, 48)} fill={`url(#g-water-${v})`} />
      <path className="night-only pool-glow" d={r(1018, 836, 616, 48)} fill="url(#g-pool)" />
      <g className="pool-refl">
        {[1176, 1260, 1344, 1428, 1512, 1110, 1480, 1560].map((px, i) => (
          <path key={px} d={r(px + 10, 836, i > 4 ? 30 : 58, i > 4 ? 20 : 32)} style={wd(i * 0.08)} />
        ))}
      </g>
      <g className="ripples">
        <path d="M1040 848h90M1180 856h70M1310 846h110M1480 860h80M1090 870h60M1250 874h120M1440 872h90" />
      </g>

      {/* garden bollards */}
      {[790, 880, 1680, 1760].map((bx, i) => (
        <g key={bx}>
          <ellipse className="night-only" cx={bx} cy={826 + (i % 2) * 4} rx="38" ry="9" fill="url(#g-spill)" />
          <path className="d frame" pathLength={1} style={o(1)} d={r(bx - 3, 806 + (i % 2) * 4, 6, 20)} />
          <circle className="night-only" cx={bx} cy={808 + (i % 2) * 4} r="12" fill="url(#g-dot)" />
        </g>
      ))}
    </svg>
  );
}

export function SceneFront() {
  const rand = rng(7);
  const tufts = Array.from({ length: 18 }, (_, i) => {
    const left = i < 9;
    return { x: left ? 40 + i * 70 + rand() * 30 : 1180 + (i - 9) * 70 + rand() * 30, y: 990 - rand() * 18, h: 40 + rand() * 46, k: i };
  });
  const flies = Array.from({ length: 12 }, () => ({ x: 600 + rand() * 1150, y: 700 + rand() * 200, d: rand() * 6 }));
  return (
    <svg className="layer layer--front" viewBox={VB} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <path className="hedge f" style={o(1.3)} d="M-400 1150V958h400c40-26 90-30 140-14 40-24 100-22 140 2 30-18 80-16 110 6 26-10 60-8 80 6V1150H-400Z" />
      <path className="hedge f" style={o(1.35)} d="M1110 1150V964c30-22 80-26 120-8 40-26 96-24 136 0 40-20 100-18 136 4 34-18 84-18 120 2 30-14 64-12 78-4 h500V1150H1110Z" />
      {tufts.map((t) => (
        <g key={t.k} className="tuft" style={{ transformOrigin: `${t.x}px ${t.y}px`, animationDelay: `${-t.k * 0.37}s` }}>
          <path d={`M${t.x} ${t.y}q-6 ${-t.h * 0.6} -18 ${-t.h} M${t.x} ${t.y}q2 ${-t.h * 0.7} 4 ${-t.h * 1.08} M${t.x} ${t.y}q8 ${-t.h * 0.5} 20 ${-t.h * 0.86}`} />
        </g>
      ))}
      <g className="flies">
        {flies.map((f, i) => (
          <circle key={i} cx={f.x} cy={f.y} r="2.6" style={{ animationDelay: `${-f.d}s` }} />
        ))}
      </g>
    </svg>
  );
}

/** One full copy of the landscape. Day and night are separate copies so the switch is a pure GPU cross-fade. */
export function Scene({ v }: { v: 'd' | 'n' }) {
  return (
    <div className={`scene scene--${v === 'd' ? 'day' : 'night'}`}>
      <SceneBack />
      <SceneHouse v={v} />
      <SceneFront />
    </div>
  );
}

/** Sky layer: gradients, sun & moon on one rotating arc, stars, drifting clouds and birds. */
export function Sky() {
  const rand = rng(2007);
  const stars = Array.from({ length: 90 }, () => ({ x: rand() * 100, y: rand() * 62, r: 0.5 + rand() * 1.3, g: Math.floor(rand() * 3) }));
  return (
    <div className="sky" aria-hidden="true">
      <div className="sky__day" />
      <div className="sky__night" />
      <div className="sky__dusk" />
      <div className="stars">
        {[0, 1, 2].map((g) => (
          <svg key={g} className={`stars__g stars__g--${g}`} viewBox="0 0 100 62" preserveAspectRatio="none">
            {stars.filter((s) => s.g === g).map((s, i) => (
              <ellipse key={i} cx={s.x} cy={s.y} rx={s.r * 0.09} ry={s.r * 0.14} />
            ))}
          </svg>
        ))}
      </div>
      <span className="shooting" />
      <div className="wheel">
        <span className="sun"><i /></span>
        <span className="moon"><i /></span>
      </div>
      <div className="clouds">
        {[0, 1, 2].map((i) => (
          <svg key={i} className={`cloud cloud--${i}`} viewBox="0 0 220 70">
            <path d="M20 62c-16 0-20-22-4-26 0-18 22-26 36-14 8-20 40-24 52-4 14-14 44-8 46 14 22-4 34 12 30 26 18 0 26 10 26 4z" />
          </svg>
        ))}
      </div>
      <div className="birds">
        {[0, 1, 2].map((i) => (
          <svg key={i} className={`bird bird--${i}`} viewBox="0 0 30 12">
            <path d="M1 3c6-2 10 0 14 6 4-6 8-8 14-6" />
          </svg>
        ))}
      </div>
    </div>
  );
}
