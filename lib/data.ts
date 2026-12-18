import 'server-only';
import { projects as fallbackProjects, heroSlides as fallbackHero, defaultSettings } from './content';
import { serverClient, supabaseConfigured } from './supabase';
import { categoryOf } from './categories';
import { normalizeSocials, type HeroSlide, type Project, type ProjectRow, type ServiceKey, type SiteSettings, type SlideRow } from './types';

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
  category: categoryOf(r.discipline),
  image: r.cover_url,
  alt: r.cover_alt || r.title,
  summary: r.summary,
  facts: Array.isArray(r.facts) ? r.facts : [],
  gallery: Array.isArray(r.gallery) ? r.gallery : [],
  featured: r.featured,
});

const fallback: Project[] = fallbackProjects.map((p) => ({ ...p, category: categoryOf(p.discipline), gallery: [], featured: Boolean(p.featured) }));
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

/** Studio details: saved values over the built-in defaults (empty fields fall back too). */
export async function getSettings(): Promise<SiteSettings> {
  if (!supabaseConfigured) return defaultSettings;
  const { data, error } = await serverClient().from('settings').select('data').eq('id', 1).maybeSingle();
  if (error) {
    console.error('[data] settings:', error.message);
    return defaultSettings;
  }
  const saved = (data?.data ?? {}) as Partial<SiteSettings>;
  const merged = { ...defaultSettings };
  for (const k of Object.keys(saved) as (keyof SiteSettings)[]) {
    const v = saved[k];
    if (k === 'serviceImages' || k === 'serviceText' || k === 'socials') continue;
    if (typeof v === 'string' && v.trim() !== '') (merged as Record<string, unknown>)[k] = v;
  }
  merged.socials = normalizeSocials(saved.socials);
  // service photos: each one falls back on its own
  merged.serviceImages = { ...defaultSettings.serviceImages };
  for (const [k, v] of Object.entries(saved.serviceImages ?? {})) {
    if (typeof v === 'string' && v && k in merged.serviceImages) merged.serviceImages[k as ServiceKey] = v;
  }
  // service texts: an empty title or description keeps the built-in one
  merged.serviceText = structuredClone(defaultSettings.serviceText);
  for (const [k, v] of Object.entries(saved.serviceText ?? {})) {
    if (!(k in merged.serviceText) || !v) continue;
    if (v.title?.trim()) merged.serviceText[k as ServiceKey].title = v.title.trim();
    if (v.text?.trim()) merged.serviceText[k as ServiceKey].text = v.text.trim();
  }
  return merged;
}

