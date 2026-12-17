# TheMineArch: Architecture & Interiors by Raza Jan

![Day](docs/preview-day.jpg)
![Night](docs/preview-night.jpg)

The website for TheMineArch, the architecture and interior studio founded by Raza Jan in 2007.
The hero is a real photograph of a courtyard pool, by **day and by night**. One click shifts it: the light
drops to blue hour first, then the lanterns come on, with a warm sunset wash and a light sweep in between,
and the whole site's theme fades with it.

<img src="docs/preview-mobile.jpg" width="420" alt="Mobile, day and night" />

## Features

- **Photo hero, day → blue hour → night**: three frames of the same photo cross-fade (GPU-composited),
  plus a sunset glow, a light sweep, a slow Ken Burns zoom and pointer/scroll parallax.
  The choice is remembered; the default follows the visitor's local time
- The night photo is from Unsplash (Unsplash License); `scripts/make_day.py` relights it as daylight and
  `scripts/make_dusk.py` makes the blue-hour frame. Replace `public/images/hero/*.jpg` with the studio's own renders anytime
- **Selected work**: full-bleed project cards that stack as you scroll
- **Project index**: filterable list, the photo follows the cursor and tilts with its speed
- **Project pages** (`/work/[slug]`): big title, two lines of facts, photos, and a "next project" link
- **Page curtain** between pages, a short **preloader** on the first visit, a **custom cursor** ("View" / "Open" / "Next"),
  **magnetic buttons** and **rolling text** on links
- **Services**: four tiles with line-drawn icons that redraw and move on hover
- Founder's note, **contact form** with a validated API route, and a live studio clock in the footer

## Run

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

Deploy by importing the repo in Vercel. No settings needed.

## Editing content

All copy is in **`lib/content.ts`**: `projects` drives the cards, the index and the project pages
(`featured: true` puts a project in the stacking cards). Entries marked `CONFIRM` are placeholders to replace
before launch: contact details, project names, years, facts and photos, and the founder quote.

- `components/Motion.tsx`: cursor, page curtain, preloader, rolling text

## Performance

- No 3D. The hero images are served responsive by `next/image` (AVIF/WebP); day is preloaded.
- The day/night switch is an opacity cross-fade (composited), not a repaint.
- Animations use transforms and opacity. Reveals use one IntersectionObserver, and parallax is set up in idle time.
- `prefers-reduced-motion` is respected (the day/night fade still plays, as a colour change).

## Stack

Next.js 16 · React 19 · TypeScript · GSAP + ScrollTrigger · Lenis · Python (Pillow, NumPy) · self-hosted Inter Tight & Instrument Serif

## Contact form

`app/api/contact/route.ts` validates enquiries. Connect an email provider (Resend, Postmark…) at the `TODO`.
