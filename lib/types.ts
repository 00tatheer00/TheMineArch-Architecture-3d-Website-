export type Fact = { label: string; value: string };
export type GalleryImage = { url: string; alt: string };

export type Project = {
  id?: string;
  slug: string;
  title: string;
  place: string;
  year: string;
  discipline: string;
  /** Which service the project belongs to (derived from `discipline`). */
  category: ServiceKey;
  image: string;
  alt: string;
  summary: string;
  facts: Fact[];
  gallery: GalleryImage[];
  featured: boolean;
};

export type HeroSlide = {
  id?: string;
  title: string;
  caption: string;
  day: string;
  /** Optional. Without it, night mode shows the day photo darkened. */
  night: string | null;
};

/** Row shapes in Supabase (snake_case). */
export type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  place: string;
  year: string;
  discipline: string;
  summary: string;
  cover_url: string;
  cover_alt: string;
  gallery: GalleryImage[];
  facts: Fact[];
  featured: boolean;
  published: boolean;
  position: number;
};

export type SlideRow = {
  id: string;
  title: string;
  caption: string;
  day_url: string;
  night_url: string | null;
  position: number;
  published: boolean;
};


/** Studio details edited in the admin panel (one row in public.settings). */
export type SiteSettings = {
  email: string;
  phone: string;
  whatsapp: string; // digits with country code, e.g. 923001234567; empty hides it
  address: string;
  city: string;
  timezone: string; // IANA name for the footer clock, e.g. Asia/Karachi
  socials: { label: string; href: string }[];
  founder: string;
  founderRole: string;
  founderQuote: string;
  founderImage: string;
  statement: string;
  /** Home page text. New lines break the line; *stars* mark the serif-italic words. */
  founded: string;
  heroTitle: string;
  heroText: string;
  heroButton: string;
  servicesTitle: string;
  workTitle: string;
  contactTitle: string;
  /** Photo revealed on hover, per service card (keys match the card icons). */
  serviceImages: Record<ServiceKey, string>;
  /** Title and one-line description per service card. */
  serviceText: Record<ServiceKey, { title: string; text: string }>;
};

export type ServiceKey = 'arch' | 'interior' | 'viz';

export const SOCIALS = ['Instagram', 'LinkedIn', 'Behance', 'Fiverr', 'Upwork', 'Facebook', 'YouTube', 'Pinterest'] as const;
