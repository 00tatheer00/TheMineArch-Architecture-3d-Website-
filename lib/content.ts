// All site copy lives here. Items marked CONFIRM are placeholders — replace before launch.

export const site = {
  name: 'TheMineArch',
  founder: 'Raza Jan',
  founderRole: 'Founder & Principal Architect',
  founded: 2007,
  // CONFIRM: carried over from the prototype
  email: 'contact@theminearch.com',
  phone: '(+706) 898-0751',
  city: 'Melbourne',
  address: '69 Queen St, Melbourne, Australia',
  timezone: 'Australia/Melbourne',
  coords: '37°49′S  144°58′E',
  socials: [
    { label: 'Instagram', href: '#' },
    { label: 'LinkedIn', href: '#' },
    { label: 'Behance', href: '#' },
  ],
};

export const nav = [
  { label: 'Work', href: '#work' },
  { label: 'Studio', href: '#studio' },
  { label: 'Disciplines', href: '#disciplines' },
  { label: 'Materials', href: '#materials' },
  { label: 'Contact', href: '#contact' },
];

/** 3D hotspots on the Residence 07 model (positions in model metres). */
export const hotspots = [
  {
    title: 'The cantilever',
    text: 'The upper floor reaches 8 m beyond its last support, giving the pool a shaded edge.',
    pos: [10.4, 5.4, -0.6] as [number, number, number],
  },
  {
    title: 'Oak brise-soleil',
    text: 'Vertical oak fins filter the low western sun and give the bedrooms privacy.',
    pos: [-1.2, 6.1, -0.1] as [number, number, number],
  },
  {
    title: 'Glass pavilion',
    text: 'Floor-to-ceiling glazing turns the whole living space towards the garden.',
    pos: [-5.2, 1.8, -1.0] as [number, number, number],
  },
  {
    title: 'Infinity pool',
    text: 'A 13 m lap pool with a flush edge, lit from within in the night render.',
    pos: [9.0, 0.3, 3.4] as [number, number, number],
  },
];

export const statement =
  'TheMineArch is an architecture and interior studio led by Raza Jan. Since 2007 we have designed homes, workplaces and landscapes where light, material and proportion do the talking — never decoration for its own sake.';

// CONFIRM: project names, places and years were drafted for layout.
export const featured = [
  {
    slug: 'noir-residence',
    title: 'Noir Residence',
    place: 'Madrid, Spain',
    year: '2024',
    discipline: 'Interior',
    image: '/images/hero-bg.jpg',
    alt: 'Living room with black marble feature wall, walnut ceiling and city views',
    summary: 'A penthouse wrapped in Nero Marquina marble and smoked walnut, lit by linear grazing light.',
  },
  {
    slug: 'garden-house',
    title: 'Garden House',
    place: 'Sydney, Australia',
    year: '2023',
    discipline: 'Architecture',
    image: '/images/project-2.jpg',
    alt: 'Double-height concrete living space opening onto a garden through full glazing',
    summary: 'A double-height concrete home that dissolves into its garden through a 7 m glass wall.',
  },
  {
    slug: 'library-office',
    title: 'The Library Office',
    place: 'Dubai, UAE',
    year: '2022',
    discipline: 'Workplace',
    image: '/images/project-3.jpg',
    alt: 'Executive office lined with lit walnut bookshelves overlooking a night skyline',
    summary: 'An executive floor organised around a walnut library wall that glows at dusk.',
  },
];

// CONFIRM: index entries
export const index = [
  { no: '07', title: 'Residence 07', place: 'Mornington, AU', discipline: 'Architecture', year: '2026', image: '/images/r07/pool-day.jpg' },
  { no: '12', title: 'Noir Residence', place: 'Madrid, ES', discipline: 'Interior', year: '2024', image: '/images/hero-bg.jpg' },
  { no: '11', title: 'Foundry Loft', place: 'Melbourne, AU', discipline: 'Interior', year: '2023', image: '/images/project-1.jpg' },
  { no: '10', title: 'Garden House', place: 'Sydney, AU', discipline: 'Architecture', year: '2023', image: '/images/project-2.jpg' },
  { no: '09', title: 'Courtyard Gardens', place: 'Perth, AU', discipline: 'Landscape', year: '2023', image: '/images/about-bg.jpg' },
  { no: '08', title: 'The Library Office', place: 'Dubai, AE', discipline: 'Workplace', year: '2022', image: '/images/project-3.jpg' },
  { no: '06', title: 'Quiet Suite', place: 'Melbourne, AU', discipline: 'Interior', year: '2022', image: '/images/contact-bg.jpg' },
  { no: '05', title: 'Harbour Pavilion', place: 'Auckland, NZ', discipline: 'Building', year: '2021', image: '/images/project-1.jpg' },
];

export const disciplines = [
  {
    no: '01',
    title: 'Architecture',
    text: 'New homes and buildings, from site strategy and massing to construction documentation.',
    points: ['Residential & commercial', 'Feasibility & planning', 'Construction documents'],
    image: '/images/r07/facade-day.jpg',
  },
  {
    no: '02',
    title: 'Interiors',
    text: 'Spaces composed of light, material and proportion, with bespoke joinery, lighting and furniture.',
    points: ['Residences & hospitality', 'Joinery & lighting design', 'Furniture & styling'],
    image: '/images/hero-bg.jpg',
  },
  {
    no: '03',
    title: 'Landscape',
    text: 'Outdoor rooms that extend the architecture: gardens, courtyards, pools and terraces.',
    points: ['Gardens & courtyards', 'Pools & terraces', 'Planting strategy'],
    image: '/images/r07/garden-day.jpg',
  },
  {
    no: '04',
    title: 'Building',
    text: 'Structural innovation and sustainable delivery, coordinated end to end with trusted builders.',
    points: ['Structure & services', 'Sustainability', 'Site supervision'],
    image: '/images/r07/pool-night.jpg',
  },
];

export const materials = [
  { name: 'Board-formed concrete', spec: 'Structure · Walls', file: 'concrete' },
  { name: 'European oak', spec: 'Floors · Brise-soleil', file: 'oak' },
  { name: 'Roman travertine', spec: 'Terraces · Pool coping', file: 'travertine' },
  { name: 'Brushed brass', spec: 'Hardware · Lighting', file: 'brass' },
  { name: 'Washed linen', spec: 'Upholstery · Drapery', file: 'linen' },
  { name: 'Terrazzo', spec: 'Wet areas · Joinery tops', file: 'terrazzo' },
  { name: 'Smoked glass', spec: 'Screens · Shelving', file: 'smoked-glass' },
];

export const process = [
  { title: 'Listen', text: 'Site walks, briefs and the details that matter to how you live and work.' },
  { title: 'Draw', text: 'Sketches, models and 3D studies, day and night, until the idea feels inevitable.' },
  { title: 'Resolve', text: 'Every junction, material and light fitting resolved on paper before site.' },
  { title: 'Build', text: 'On site with builders and craftspeople through to the final styled reveal.' },
];

// CONFIRM: figures other than "founded"
export const facts = [
  { value: 2007, label: 'Founded by Raza Jan' },
  { value: 240, suffix: '+', label: 'Projects completed' },
  { value: 12, label: 'Countries' },
  { value: 4, label: 'Disciplines, one studio' },
];

// CONFIRM: founder words drafted for layout
export const founderQuote =
  'Architecture is patience — the patience to get every detail right, and the courage to leave out everything else.';

/** Residence 07 renders: every view exists at 14:00 and 21:30 (rendered from the live 3D model). */
export const residence = [
  {
    key: 'pool',
    title: 'The cantilever',
    text: 'The first floor reaches eight metres past its last support and shades the pool terrace.',
    spec: '8 m overhang',
  },
  {
    key: 'garden',
    title: 'Arrival through the garden',
    text: 'A board-formed concrete wall leads you in, then gives way to a fully glazed living room.',
    spec: 'Board-formed concrete',
  },
  {
    key: 'facade',
    title: 'North elevation',
    text: 'Oak fins filter the western sun; at night the same facade becomes a lantern.',
    spec: 'Oak brise-soleil',
  },
  {
    key: 'aerial',
    title: 'The site from above',
    text: 'House, deck and pool sit on one line, with the garden left open to the north.',
    spec: '1 200 m² site',
  },
];
