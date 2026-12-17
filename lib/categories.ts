import type { ServiceKey } from './types';

/**
 * The three services are also the project categories. A project's category is stored in its
 * `discipline` column as the key ('arch' | 'interior' | 'viz'); older values written as words
 * ("Architecture", "Interior", "Workplace"…) are mapped here, so no data migration is needed.
 */
export const CATEGORIES: { key: ServiceKey; slug: string; label: string }[] = [
  { key: 'arch', slug: 'architecture', label: 'Architecture' },
  { key: 'interior', slug: 'interiors', label: 'Interiors' },
  { key: 'viz', slug: 'visualization', label: 'Visualization' },
];

export function categoryOf(discipline: string | null | undefined): ServiceKey {
  const d = (discipline ?? '').trim().toLowerCase();
  if (d === 'arch' || d.startsWith('architect') || d === 'building' || d === 'landscape') return 'arch';
  if (d === 'viz' || d.startsWith('visuali') || d.includes('render') || d === '3d') return 'viz';
  return 'interior'; // interior, interiors, workplace, anything else
}

export const slugOf = (key: ServiceKey) => CATEGORIES.find((c) => c.key === key)!.slug;
export const bySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
