export type Fact = { label: string; value: string };
export type GalleryImage = { url: string; alt: string };

export type Project = {
  id?: string;
  slug: string;
  title: string;
  place: string;
  year: string;
  discipline: string;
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

export const DISCIPLINES = ['Architecture', 'Interior', 'Landscape', 'Workplace', 'Building'] as const;
