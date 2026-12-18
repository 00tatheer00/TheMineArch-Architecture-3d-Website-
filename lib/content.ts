// Built-in copy. Studio details, projects and hero slides are edited in the admin panel (Supabase);
// the values here are the fallback when Supabase is not connected. Items marked CONFIRM are placeholders.
import { normalizeSocials, type SiteSettings } from './types';

export const site = {
  name: 'TheMineArch',
  founder: 'Syed Raza Jan',
  founderRole: 'Founder & Principal Architect',
  founded: 2017,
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
  { label: 'Services', href: '/#services' },
  { label: 'Work', href: '/#work' },
  { label: 'Studio', href: '/#founder' },
  { label: 'Contact', href: '/#contact' },
];

/** Hero carousel fallback (used only when Supabase is not connected; the same slides are seeded by supabase/schema.sql). */
export const heroSlides = [
  { title: 'The Courtyard', caption: 'Day & night study', day: '/images/hero/day.jpg', night: '/images/hero/night.jpg' as string | null },
  { title: 'Garden House', caption: 'Sydney, Australia', day: '/images/project-2.jpg', night: null as string | null },
  { title: 'Foundry Loft', caption: 'Melbourne, Australia', day: '/images/project-1.jpg', night: null as string | null },
];

export const statement =
  'TheMineArch is an architecture and interior studio led by Syed Raza Jan. Since 2017 we have shaped homes, workplaces and gardens where light and proportion do the talking.';

export type Project = {
  slug: string;
  title: string;
  place: string;
  year: string;
  discipline: 'Interior' | 'Architecture' | 'Workplace' | 'Landscape';
  image: string;
  alt: string;
  summary: string;
  /** Two short lines for the project page — no long essays. */
  facts: { label: string; value: string }[];
  featured?: boolean;
};

// CONFIRM: project names, places, years, facts and photos were drafted for layout — replace with the studio's own.
export const projects: Project[] = [
  {
    slug: 'noir-residence',
    title: 'Noir Residence',
    place: 'Madrid, Spain',
    year: '2024',
    discipline: 'Interior',
    image: '/images/hero-bg.jpg',
    alt: 'Living room with black marble feature wall, walnut ceiling and city views',
    summary: 'A penthouse wrapped in Nero Marquina marble and smoked walnut, lit by linear grazing light.',
    facts: [{ label: 'Area', value: '310 m²' }, { label: 'Scope', value: 'Full interior' }],
    featured: true,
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
    facts: [{ label: 'Area', value: '420 m²' }, { label: 'Scope', value: 'Architecture & interior' }],
    featured: true,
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
    facts: [{ label: 'Area', value: '260 m²' }, { label: 'Scope', value: 'Workplace interior' }],
    featured: true,
  },
  {
    slug: 'foundry-loft',
    title: 'Foundry Loft',
    place: 'Melbourne, Australia',
    year: '2023',
    discipline: 'Interior',
    image: '/images/project-1.jpg',
    alt: 'Industrial loft with tall steel windows, brick walls and a low grey sofa',
    summary: 'A former foundry turned family loft: steel windows, old brick and soft, low furniture.',
    facts: [{ label: 'Area', value: '240 m²' }, { label: 'Scope', value: 'Interior & joinery' }],
  },
  {
    slug: 'quiet-suite',
    title: 'Quiet Suite',
    place: 'Melbourne, Australia',
    year: '2022',
    discipline: 'Interior',
    image: '/images/contact-bg.jpg',
    alt: 'Dark bedroom with concrete wall, pleated lamp and linen bedding',
    summary: 'A main suite in concrete, linen and smoked oak — made for slow mornings.',
    facts: [{ label: 'Area', value: '85 m²' }, { label: 'Scope', value: 'Interior' }],
  },
];

export const featured = projects.filter((p) => p.featured);

export const services = [
  { no: '01', title: 'Architecture', text: 'New homes and buildings, from first sketch to built detail.', icon: 'arch' },
  { no: '02', title: 'Interiors', text: 'Rooms of light, material and bespoke joinery.', icon: 'interior' },
  { no: '03', title: 'Visualization', text: 'Photoreal 3D renders and walkthroughs, by day and by night.', icon: 'viz' },
] as const;

// CONFIRM: founder words drafted for layout
export const founderQuote =
  'Architecture is patience — the patience to get every detail right, and the courage to leave out everything else.';

/** Fallback studio details (the admin panel's “Studio details” tab overrides these). */
export const defaultSettings: SiteSettings = {
  email: site.email,
  phone: site.phone,
  whatsapp: '',
  address: site.address,
  city: site.city,
  timezone: site.timezone,
  socials: normalizeSocials([]),
  founder: site.founder,
  founderRole: site.founderRole,
  founderQuote,
  founderImage: '/images/about-bg.jpg',
  statement,
  founded: String(site.founded),
  heroTitle: 'Spaces shaped\nby *light*,\nbuilt to *last.*',
  heroText: `Architecture and interiors by ${site.founder}, since ${site.founded}.`,
  heroButton: 'Explore our work',
  servicesTitle: 'Three disciplines,\none *studio.*',
  workTitle: 'Recent projects,\nquietly *remarkable.*',
  contactTitle: "Let's design\nwhat's *next.*",
  serviceImages: { arch: '/images/hero/day.jpg', interior: '/images/hero-bg.jpg', viz: '/images/night/garden-house.jpg' },
  serviceText: Object.fromEntries(services.map((s) => [s.icon, { title: s.title, text: s.text }])) as SiteSettings['serviceText'],
};
