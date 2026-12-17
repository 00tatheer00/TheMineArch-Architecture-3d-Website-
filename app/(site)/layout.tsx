import SmoothScroll from '@/components/SmoothScroll';
import { Cursor, Curtain, Preloader } from '@/components/Motion';
import { SiteSettingsProvider } from '@/components/SiteSettings';
import { getSettings } from '@/lib/data';

export const revalidate = 300;

/** Public site chrome: studio details, preloader, smooth scroll, page curtain and custom cursor (not used by /admin). */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <SiteSettingsProvider value={settings}>
      <Preloader />
      <SmoothScroll />
      {children}
      <Curtain />
      <Cursor />
    </SiteSettingsProvider>
  );
}
