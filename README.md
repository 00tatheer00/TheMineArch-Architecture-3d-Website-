# TheMineArch — website

![Desktop hero](docs/preview-desktop.png)

Next.js 16 site for TheMineArch, the interior & architecture studio founded by Raza Jan in 2007.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production
```

Deploy: push to GitHub and import the repo in Vercel (no settings needed).

## Editing content

All text lives in **`lib/content.ts`**: services, projects, stats, founder bio, journal and contact details.
Items marked `CONFIRM` are placeholders. Replace them before launch (contact details come from the
prototype, and the project names, stats and founder quote were drafted for layout).

Images are in `public/images/`. Keep new photos around 1600–2000px wide; Next.js serves AVIF/WebP automatically.

## Contact form

`app/api/contact/route.ts` validates enquiries but doesn't send them anywhere yet. Hook up an email
provider (Resend, Postmark, etc.) where the `TODO` is.

## How it stays fast

- **3D hero** (`components/three/HeroScene.tsx`): the whole procedural skyline is one instanced draw call.
  Edges, windows, light sweep and fog are all computed in a shader, with no post-processing.
- three.js only downloads **after the page has loaded**, so it never delays first paint.
- Rendering **stops when the hero is off-screen**, and pixel ratio drops automatically if the first frames are slow.
- Devices without hardware-accelerated WebGL, with data-saver on, or with very weak CPUs get a static hero
  (`?3d=1` / `?3d=0` force either mode for testing).
- The preloader and hero intro are pure CSS. Scroll reveals use one IntersectionObserver plus CSS transitions,
  and only transform/opacity/clip-path are animated.
- Honors `prefers-reduced-motion`.

Lighthouse (local production build): Mobile 95 / 100 / 100 / 100, Desktop 99 / 100 / 100 / 100
(Performance / Accessibility / Best Practices / SEO).

## Stack

Next.js 16 (App Router) · React 19 · three.js + React Three Fiber · GSAP ScrollTrigger · Lenis · self-hosted fonts (Yeseva One, Manrope)
