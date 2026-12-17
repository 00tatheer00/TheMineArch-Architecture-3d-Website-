'use client';

import { createContext, useContext } from 'react';
import { defaultSettings } from '@/lib/content';
import type { SiteSettings } from '@/lib/types';

const Ctx = createContext<SiteSettings>(defaultSettings);

/** Studio details (from the admin panel) for every component on the public site. */
export function SiteSettingsProvider({ value, children }: { value: SiteSettings; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSite = () => useContext(Ctx);
