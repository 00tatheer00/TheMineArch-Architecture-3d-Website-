# TheMineArch: Architecture & Interiors by Raza Jan

![Day render](docs/preview-day.jpg)
![Night render](docs/preview-night.jpg)

The website for TheMineArch, the architecture and interior studio founded by Raza Jan in 2007.
The hero is a real-time 3D concept model, **Residence 07**, with a **Day render / Night render** switch.
One click sets the sun, turns on the interior and garden lights, makes the pool glow, and fades the whole site's theme with it.

<img src="docs/preview-mobile.jpg" width="420" alt="Mobile, day and night" />

## Features

- **Real-time 3D villa** (three.js): a cantilevered house on a presentation plinth with soft shadows, glass reflections, an animated pool, garden lamps and bloom at night
- **Day / Night render**: animated sunset with GSAP; the site theme follows using CSS `@property` colour transitions. The choice is remembered, and the default follows the visitor's local time
- **Intro**: the camera starts on a top-down plan view and tilts into perspective while the building assembles
- **Hotspots** on the model (cantilever, brise-soleil, glass pavilion, pool), plus drag-to-orbit on desktop
- **Scroll-lit studio statement**, editorial **selected work**, and a filterable **project index** with a cursor-following preview
- **Sketch → render slider**: the concept sketch is generated from the photo with Python
- **Disciplines** accordion, a **material library** whose textures are generated with Python (tiles tilt and catch the light), the founder's note, process steps, animated facts
- **Contact form** with a validated API route, and a live studio clock in the footer

## Run

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
npm run assets               # regenerate Python assets (needs Pillow + NumPy)
```

Deploy by importing the repo in Vercel. No settings needed.

## Editing content

All copy is in **`lib/content.ts`**. Entries marked `CONFIRM` are placeholders to replace before launch: contact details,
project names and years, stats, and the founder quote.

- `scripts/make_assets.py`: Python generator for `public/images/sketch-living.jpg` and `public/images/materials/*.jpg`
- `public/images/render-*.jpg`: frames rendered from the live 3D scene, used as instant posters and as the fallback
- `components/villa/VillaScene.ts`: the 3D model, lighting and day/night logic

## Performance

- three.js only downloads **after the page has loaded**. Until then, pre-rendered day/night posters show instantly.
- Static geometry is merged per material, so the scene needs only a handful of draw calls. One shadow light, whose shadow map re-renders only while something moves.
- Bloom runs at half resolution and **only for the night render** on desktop.
- The render loop **stops when the hero is off-screen**, and quality drops automatically if the first frames are slow.
- Phones and PCs without hardware WebGL, with data-saver on, or with weak CPUs keep the poster images instead of the 3D scene
  (`?3d=1` / `?3d=0` forces either mode).
- Animations use transforms only. Reveals use one IntersectionObserver, and parallax is set up in idle time.
- `prefers-reduced-motion` is respected.

Lighthouse (production build): **Desktop 100 / 100 / 100 / 100**, **Mobile 91–95 / 100 / 100 / 100**
(Performance / Accessibility / Best Practices / SEO).

## Stack

Next.js 16 · React 19 · TypeScript · three.js · GSAP + ScrollTrigger · Lenis · Python (Pillow, NumPy) · self-hosted Inter Tight & Instrument Serif

## Contact form

`app/api/contact/route.ts` validates enquiries. Connect an email provider (Resend, Postmark…) at the `TODO`.
