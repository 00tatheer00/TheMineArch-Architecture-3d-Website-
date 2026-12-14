import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import SmoothScroll from '@/components/SmoothScroll';
import Cursor from '@/components/Cursor';
import Preloader from '@/components/Preloader';

const display = localFont({
  src: './fonts/yeseva.woff2',
  weight: '400',
  variable: '--font-display',
  display: 'swap',
});

const sans = localFont({
  src: './fonts/manrope.woff2',
  weight: '200 800',
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://theminearch.com'),
  title: 'TheMineArch — Interior & Architecture Studio',
  description:
    'TheMineArch is an architecture and interior design studio founded in 2007 by Raza Jan. Architecture, interiors, landscape and building design.',
  openGraph: {
    title: 'TheMineArch — Interior & Architecture Studio',
    description: 'Architecture and interiors that endure. Founded in 2007 by Raza Jan.',
    siteName: 'TheMineArch',
    type: 'website',
    images: ['/images/hero-bg.jpg'],
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0b0b0b',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Show the intro preloader once per browser session only. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var d=document.documentElement;if(sessionStorage.getItem('ma-seen'))d.classList.add('no-pre');sessionStorage.setItem('ma-seen','1')}catch(e){}",
          }}
        />
      </head>
      <body>
        <Preloader />
        <SmoothScroll />
        <Cursor />
        {children}
      </body>
    </html>
  );
}
