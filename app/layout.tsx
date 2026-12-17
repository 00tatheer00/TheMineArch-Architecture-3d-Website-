import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './sections.css';
import { themeInitScript } from '@/lib/theme';
import SmoothScroll from '@/components/SmoothScroll';
import { Cursor, Curtain, Preloader } from '@/components/Motion';

const sans = localFont({
  src: './fonts/inter-tight.woff2',
  weight: '100 900',
  variable: '--font-sans',
  display: 'swap',
});

const serif = localFont({
  src: [
    { path: './fonts/instrument-serif.woff2', weight: '400', style: 'normal' },
    { path: './fonts/instrument-serif-italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  // Absolute base for link previews: an explicit site URL wins, then Vercel's production domain.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : 'https://theminearch.vercel.app'),
  ),
  title: 'TheMineArch — Architecture & Interiors by Raza Jan',
  description:
    'TheMineArch is an architecture and interior design studio founded in 2007 by Raza Jan. Architecture, interiors, landscape and building — shaped by light.',
  openGraph: {
    title: 'TheMineArch — Architecture & Interiors',
    description: 'Spaces shaped by light. Architecture and interior studio founded by Raza Jan in 2007.',
    siteName: 'TheMineArch',
    type: 'website',
    locale: 'en_AU',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TheMineArch — Architecture & Interiors',
    description: 'Spaces shaped by light. Architecture and interior studio founded by Raza Jan in 2007.',
  },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#efece6' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0e12' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="day" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <Preloader />
        <SmoothScroll />
        {children}
        <Curtain />
        <Cursor />
      </body>
    </html>
  );
}
