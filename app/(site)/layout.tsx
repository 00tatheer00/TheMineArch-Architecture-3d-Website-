import SmoothScroll from '@/components/SmoothScroll';
import { Cursor, Curtain, Preloader } from '@/components/Motion';

/** Public site chrome: preloader, smooth scroll, page curtain and custom cursor (not used by /admin). */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      {children}
      <Curtain />
      <Cursor />
    </>
  );
}
