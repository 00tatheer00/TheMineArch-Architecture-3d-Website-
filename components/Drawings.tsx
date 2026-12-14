/**
 * Architectural line drawings of Residence 07 (elevation and site plan).
 * Every stroke uses pathLength=1, so a single CSS variable (--p, 0→1) draws
 * the whole sheet: see .drawing in sections.css and useDraw() in DrawOnScroll.
 */

type P = { d: string; k?: 'thin' | 'dash' | 'accent' | 'hatch' };

const el: P[] = [
  // ground + site
  { d: 'M20 360H1180' },
  { d: 'M40 372H1160', k: 'thin' },
  // anchor wall
  { d: 'M196 360V276H232V360' },
  // ground-floor glass pavilion
  { d: 'M232 276H560V360' },
  { d: 'M262 276V360M322 276V360M382 276V360M442 276V360M502 276V360', k: 'thin' },
  { d: 'M232 352H560', k: 'thin' },
  // first-floor cantilever + slab
  { d: 'M250 268H730V256H250Z' },
  { d: 'M250 256V184H730V256' },
  { d: 'M560 184V256M640 184V256', k: 'thin' },
  // oak brise-soleil
  {
    d: Array.from({ length: 30 }, (_, i) => `M${262 + i * 10} 188V252`).join(''),
    k: 'thin',
  },
  // roof + fascia
  { d: 'M242 184V170H740V184' },
  { d: 'M246 176H736', k: 'thin' },
  // pool (section below ground)
  { d: 'M600 360V392H900V360', k: 'dash' },
  { d: 'M600 366H900', k: 'thin' },
  // trees
  { d: 'M118 360V250M118 290L96 262M118 300L142 270', k: 'thin' },
  { d: 'M118 238m-58 0a58 52 0 1 0 116 0a58 52 0 1 0 -116 0', k: 'thin' },
  { d: 'M1000 360V236M1000 280L978 248M1000 270L1024 244', k: 'thin' },
  { d: 'M1000 220m-66 0a66 58 0 1 0 132 0a66 58 0 1 0 -132 0', k: 'thin' },
  // human scale figure
  { d: 'M820 360L826 330L832 360M826 330V306M816 318L836 318M826 300m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0', k: 'thin' },
  // dimensions
  { d: 'M250 130H730M250 122V138M730 122V138M250 130L258 126M250 130L258 134M730 130L722 126M730 130L722 134', k: 'accent' },
  { d: 'M790 170V360M782 170H798M782 360H798', k: 'accent' },
  { d: 'M560 108V150M560 108', k: 'dash' },
];

const plan: P[] = [
  // site boundary
  { d: 'M30 40H770V570H30Z', k: 'dash' },
  // ground-floor walls (thick) + glass line
  { d: 'M150 140H470V150H160V330H150Z' },
  { d: 'M160 330H470V140', k: 'thin' },
  { d: 'M110 140H150V420H110Z' },
  // first-floor cantilever outline (dashed above)
  { d: 'M170 125H640V345H170', k: 'dash' },
  // internal: kitchen island, stair, core
  { d: 'M330 190H400V215H330Z', k: 'thin' },
  { d: 'M170 160H200V250H170ZM170 175H200M170 190H200M170 205H200M170 220H200M170 235H200', k: 'thin' },
  { d: 'M440 170H460V300H440Z', k: 'thin' },
  // sofa + dining
  { d: 'M210 260H300V284H210ZM210 260V310H230V284', k: 'thin' },
  { d: 'M320 265H390V290H320Z', k: 'thin' },
  // deck (hatched)
  { d: 'M160 345H460V470H160Z' },
  { d: Array.from({ length: 14 }, (_, i) => `M${170 + i * 21} 350V465`).join(''), k: 'hatch' },
  // pool + terrace
  { d: 'M480 360H760V460H480Z' },
  { d: 'M490 370H750V450H490Z', k: 'thin' },
  { d: 'M470 470H770V530H470Z', k: 'thin' },
  // stepping stones
  { d: 'M250 490h34v14h-34zM240 520h34v14h-34zM256 550h34v14h-34z', k: 'thin' },
  // trees
  { d: 'M80 90m-34 0a34 34 0 1 0 68 0a34 34 0 1 0 -68 0M80 90m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', k: 'thin' },
  { d: 'M720 90m-40 0a40 40 0 1 0 80 0a40 40 0 1 0 -80 0M720 90m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', k: 'thin' },
  { d: 'M70 470m-30 0a30 30 0 1 0 60 0a30 30 0 1 0 -60 0', k: 'thin' },
  // north arrow + scale bar
  { d: 'M700 210L715 250L700 242L685 250ZM700 196V210', k: 'accent' },
  { d: 'M560 560H680M560 554V566M600 556V564M640 556V564M680 554V566', k: 'accent' },
  // dimensions
  { d: 'M150 105H470M150 98V112M470 98V112', k: 'accent' },
];

function Sheet({ paths, viewBox, labels, className }: { paths: P[]; viewBox: string; labels: { x: number; y: number; t: string; a?: 'middle' | 'start' | 'end' }[]; className?: string }) {
  return (
    <svg className={`drawing ${className ?? ''}`} viewBox={viewBox} fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {paths.map((p, i) => (
        <path key={i} d={p.d} pathLength={1} className={`ln${p.k ? ` ln--${p.k}` : ''}`} style={{ '--o': (i / paths.length) * 0.5 } as React.CSSProperties} />
      ))}
      {labels.map((l) => (
        <text key={l.t} x={l.x} y={l.y} textAnchor={l.a ?? 'middle'} className="drawing__t">
          {l.t}
        </text>
      ))}
    </svg>
  );
}

export function Elevation({ className }: { className?: string }) {
  return (
    <Sheet
      className={className}
      paths={el}
      viewBox="0 0 1200 420"
      labels={[
        { x: 490, y: 118, t: '18 000' },
        { x: 806, y: 270, t: '7 400', a: 'start' },
        { x: 560, y: 100, t: 'CANTILEVER 8 000' },
        { x: 750, y: 410, t: 'POOL — 13 000 × 4 200' },
        { x: 40, y: 410, t: 'NORTH ELEVATION  1:100', a: 'start' },
      ]}
    />
  );
}

export function Plan({ className }: { className?: string }) {
  return (
    <Sheet
      className={className}
      paths={plan}
      viewBox="0 0 800 600"
      labels={[
        { x: 310, y: 92, t: '12 400' },
        { x: 620, y: 412, t: 'POOL' },
        { x: 310, y: 412, t: 'DECK' },
        { x: 300, y: 240, t: 'LIVING' },
        { x: 700, y: 188, t: 'N' },
        { x: 620, y: 590, t: '0   2   4   6 m' },
        { x: 40, y: 30, t: 'SITE PLAN  1:200', a: 'start' },
      ]}
    />
  );
}
