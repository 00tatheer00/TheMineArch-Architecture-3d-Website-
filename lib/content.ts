// All site copy lives here so it can be edited without touching components.
// Items marked CONFIRM are placeholders carried over from the prototype or
// drafted for layout — replace them with real studio details before launch.

export const site = {
  name: 'TheMineArch',
  tagline: 'Interior & Architecture Studio',
  founded: 2007,
  founder: 'Raza Jan',
  founderRole: 'Founder & Principal Designer',
  // CONFIRM: prototype placeholder contact details
  email: 'contact@theminearch.com',
  phone: '(+706) 898-0751',
  address: ['69 Queen St, Melbourne', 'Australia'],
  socials: [
    { label: 'Instagram', href: '#' },
    { label: 'Facebook', href: '#' },
    { label: 'X', href: '#' },
    { label: 'YouTube', href: '#' },
  ],
};

export const nav = [
  { label: 'Studio', href: '#studio' },
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'Process', href: '#process' },
  { label: 'Journal', href: '#journal' },
  { label: 'Contact', href: '#contact' },
];

export const services = [
  {
    no: '01',
    title: 'Architecture',
    text: 'Innovative architectural planning and contemporary design — from first sketch and massing studies to construction-ready drawings.',
    tags: ['Residential', 'Commercial', 'Planning'],
  },
  {
    no: '02',
    title: 'Interior',
    text: 'Interiors composed of light, material and proportion. Bespoke joinery, lighting and furniture curated around how you actually live.',
    tags: ['Residences', 'Hospitality', 'Workplace'],
  },
  {
    no: '03',
    title: 'Landscape',
    text: 'Outdoor rooms that extend the architecture — gardens, courtyards and terraces designed to soften and frame the built form.',
    tags: ['Gardens', 'Courtyards', 'Terraces'],
  },
  {
    no: '04',
    title: 'Building',
    text: 'Comprehensive building design, structural innovation and sustainable development, coordinated end to end with trusted builders.',
    tags: ['Structure', 'Sustainability', 'Delivery'],
  },
];

// CONFIRM: project names, locations and years are drafted for layout.
export const projects = [
  {
    title: 'Noir Residence',
    category: 'Interior',
    location: 'Spain',
    year: '2024',
    image: '/images/hero-bg.jpg',
    alt: 'Living room with black marble feature wall, walnut ceiling and city views',
  },
  {
    title: 'Foundry Loft',
    category: 'Interior · Renovation',
    location: 'Melbourne',
    year: '2023',
    image: '/images/project-1.jpg',
    alt: 'Industrial loft with exposed brick, steel windows and a low grey sofa',
  },
  {
    title: 'Garden House',
    category: 'Architecture',
    location: 'Sydney',
    year: '2023',
    image: '/images/project-2.jpg',
    alt: 'Double-height concrete living space opening onto a garden through full glazing',
  },
  {
    title: 'The Library Office',
    category: 'Workplace',
    location: 'Dubai',
    year: '2022',
    image: '/images/project-3.jpg',
    alt: 'Executive office lined with lit walnut bookshelves overlooking a night skyline',
  },
  {
    title: 'Quiet Suite',
    category: 'Interior',
    location: 'Melbourne',
    year: '2022',
    image: '/images/contact-bg.jpg',
    alt: 'Dark bedroom with linen bedding, board-formed concrete and a pleated lamp',
  },
];

// CONFIRM: figures other than years are placeholders.
export const stats = [
  { value: new Date().getFullYear() - 2007, suffix: '', label: 'Years of practice' },
  { value: 240, suffix: '+', label: 'Projects delivered' },
  { value: 12, suffix: '', label: 'Countries' },
  { value: 4, suffix: '', label: 'Disciplines, one studio' },
];

export const process = [
  {
    title: 'Listen',
    text: 'We start with how you live and work — site visits, briefs and the details that matter to you.',
  },
  {
    title: 'Concept',
    text: 'Sketches, mood, material palettes and 3D studies until the idea feels inevitable.',
  },
  {
    title: 'Develop',
    text: 'Technical drawings, joinery, lighting and specification — every junction resolved on paper first.',
  },
  {
    title: 'Deliver',
    text: 'We stay on site with builders and craftspeople through to the final styled reveal.',
  },
];

export const principles = [
  'Light before decoration',
  'Materials that age well',
  'Proportion is everything',
  'Details you can feel',
];

export const journal = [
  {
    date: 'Nov 2026',
    title: 'Designing with dark materials',
    text: 'Why black marble, smoked oak and bronze make a room feel warmer, not smaller — when the light is right.',
    image: '/images/hero-bg.jpg',
  },
  {
    date: 'Sep 2026',
    title: 'Inside the studio',
    text: 'Models, sketches and samples: a look at how a TheMineArch project takes shape on the table.',
    image: '/images/about-bg.jpg',
  },
  {
    date: 'Jul 2026',
    title: 'Sustainable without compromise',
    text: 'How we bring low-impact materials into projects without trading away a single detail.',
    image: '/images/project-2.jpg',
  },
];

// CONFIRM: founder copy drafted for layout — replace with Raza Jan's own words.
export const founder = {
  quote:
    'Great architecture is patience — the patience to get every detail right, and the courage to leave out everything else.',
  bio: [
    'Raza Jan founded TheMineArch in 2007 with a simple conviction: a space should be designed around the people who live in it, not around trends.',
    'Nearly two decades on, he still leads every project personally — from the first conversation and site walk to the final styled reveal — guiding a studio of architects, interior designers and makers.',
  ],
};
