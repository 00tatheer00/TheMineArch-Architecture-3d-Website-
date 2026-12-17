# TheMineArch: Architecture & Interiors by Raza Jan

![Day](docs/preview-day.jpg)
![Night](docs/preview-night.jpg)

The website for TheMineArch, the architecture and interior studio founded by Raza Jan in 2007.
The hero is a **2D animated villa** that draws itself as a line drawing, then fills with colour.
One click shifts it from **day to night**: the sun sets along an arc, the moon and stars come out, the windows
light up one by one, the pool glows, and the whole site's theme fades with it.

<img src="docs/preview-mobile.jpg" width="420" alt="Mobile, day and night" />

## Features

- **2D hero illustration** (SVG): self-drawing line intro, parallax layers (pointer + scroll), swaying trees and grass,
  drifting clouds, birds by day, stars, a shooting star and fireflies by night
- **Smooth Day / Night**: a GPU cross-fade between a day and a night copy of the scene, plus a sunset glow mid-way.
  The choice is remembered; the default follows the visitor's local time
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

- `components/HeroScene.tsx`: the hero illustration (sky, house, garden)
- `components/Motion.tsx`: cursor, page curtain, preloader, rolling text

## Performance

- No 3D and no animation libraries beyond GSAP; the hero is inline SVG, so it paints with the HTML.
- The day/night switch is an opacity cross-fade (composited), not a repaint; the hidden copy pauses its animations.
- Animations use transforms and opacity. Reveals use one IntersectionObserver, and parallax is set up in idle time.
- `prefers-reduced-motion` is respected (the day/night fade still plays, as a colour change).

## Stack

Next.js 16 · React 19 · TypeScript · GSAP + ScrollTrigger · Lenis · self-hosted Inter Tight & Instrument Serif

## Contact form

`app/api/contact/route.ts` validates enquiries. Connect an email provider (Resend, Postmark…) at the `TODO`.
