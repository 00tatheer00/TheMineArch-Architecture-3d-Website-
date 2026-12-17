import 'server-only';
import { projects as fallbackProjects, heroSlides as fallbackHero } from './content';
import { serverClient, supabaseConfigured } from './supabase';
import type { HeroSlide, Project, ProjectRow, SlideRow } from './types';

/**
 * Content for the public site. Comes from Supabase (published rows, in admin order);
 * if Supabase is not configured or unreachable, the bundled content in lib/content.ts is used,
 * so the site never renders empty.
 */

const fromRow = (r: ProjectRow): Project => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  place: r.place,
  year: r.year,
  discipline: r.discipline,
  image: r.cover_url,
  alt: r.cover_alt || r.title,
  summary: r.summary,
  facts: Array.isArray(r.facts) ? r.facts : [],
  gallery: Array.isArray(r.gallery) ? r.gallery : [],
  featured: r.featured,
});

const fallback: Project[] = fallbackProjects.map((p) => ({ ...p, gallery: [], featured: Boolean(p.featured) }));
const fallbackSlides: HeroSlide[] = fallbackHero;

export async function getProjects(): Promise<Project[]> {
  if (!supabaseConfigured) return fallback;
  const { data, error } = await serverClient()
    .from('projects')
    .select('*')
    .eq('published', true)
    .order('position')
    .order('created_at');
  if (error) {
    console.error('[data] projects:', error.message);
    return fallback;
  }
  return (data as ProjectRow[]).map(fromRow);
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  if (!supabaseConfigured) return fallbackSlides;
  const { data, error } = await serverClient()
    .from('hero_slides')
    .select('*')
    .eq('published', true)
    .order('position')
    .order('created_at');
  if (error || !data?.length) {
    if (error) console.error('[data] hero_slides:', error.message);
    return fallbackSlides;
  }
  return (data as SlideRow[]).map((r) => ({ id: r.id, title: r.title, caption: r.caption, day: r.day_url, night: r.night_url }));
}
