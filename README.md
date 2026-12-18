# TheMineArch: Architecture & Interiors by Syed Raza Jan

![Day](docs/preview-day.jpg)
![Night](docs/preview-night.jpg)

The website for TheMineArch, the architecture and interior studio founded by Syed Raza Jan in 2017.
The hero is a real photograph of a courtyard pool, by **day and by night**. One click shifts it: the light
drops to blue hour first, then the lanterns come on, with a warm sunset wash and a light sweep in between,
and the whole site's theme fades with it.

<img src="docs/preview-mobile.jpg" width="420" alt="Mobile, day and night" />

## Features

- **Hero carousel** (slides from the admin panel): autoplay with progress bars, arrows, swipe; pauses off screen
- **Day → blue hour → night** on every slide: the frames cross-fade (GPU-composited),
  plus a sunset glow, a light sweep, a slow Ken Burns zoom and pointer/scroll parallax.
  The choice is remembered; the default follows the visitor's local time
- The starter courtyard slide: night photo from Unsplash (Unsplash License), day frame relit from it with `scripts/make_day.py`
- **Selected work**: full-bleed project cards that stack as you scroll
- **Project pages** (`/work/[slug]`): big title, facts, photos; back link to its category and a "next project" in the same category
- **Page curtain** between pages, a short **preloader** on the first visit, a **custom cursor** ("View" / "Open" / "Next"),
  **magnetic buttons** and **rolling text** on links
- **Services = categories** (Architecture, Interiors, Visualization): photo cards; each opens its own page
  (`/services/architecture`, `/services/interiors`, `/services/visualization`) listing that category's projects
- Founder's note, **contact form** with a validated API route, and a live studio clock in the footer

## Run

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

Deploy by importing the repo in Vercel. No settings needed.

## Admin panel (Supabase)

Hero slides and projects are managed at **`/admin`** and stored in Supabase (database + image storage).
Saving in the admin panel updates the live site immediately.

**One-time setup**

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor** → paste [`supabase/schema.sql`](supabase/schema.sql) → **Run**. This creates the tables, security rules,
   the `media` image bucket, and copies in the current slides and projects.
3. **Authentication → Users → Add user** with your email and a password (tick *Auto confirm*).
4. Make that user an admin (SQL Editor):
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
5. **Authentication → Sign In / Providers** → turn off *Allow new users to sign up*.
6. The project URL and anon key are in `.env.production` (committed; both are public by design). To use another
   Supabase project, change them there or override them in Vercel → Settings → Environment Variables.
   Never commit the database password or the `service_role` key.

**What the admin can do**

- **Hero slides**: day photo + optional night photo of the same view (without one, night mode darkens the day photo),
  title, caption, show/hide, drag to reorder. The home page carousel shows them in that order.
- **Projects**: title, page URL, category (which service page it is listed on), location, year, a one-to-two-line summary, cover photo + alt text,
  gallery (multi-upload, drag to reorder), up to four facts, *Featured* (big stacking cards) and *Published*.
- **Studio details**: home page text (hero headline, line and button, section headings; *stars* = italic), founding year,
  social links incl. Fiverr and Upwork (icons on the hero rail, menu and footer), email, phone, WhatsApp, address, city + time zone (footer clock), social links, founder name,
  role, quote and photo, and each service card (title, one line, photo). (Existing projects: run `supabase/settings.sql` once.)
- Photos are resized in the browser before upload (long edge 2400 px, JPEG), so the site stays fast.
  Replaced or deleted photos are removed from storage.

Security: anyone can read published rows; only users listed in `public.admins` can write (Row Level Security),
and the `/api/revalidate` endpoint checks the same rule. If Supabase is not configured or unreachable, the site falls
back to the built-in content in `lib/content.ts`, so it never renders empty.

## Editing content

Projects, hero slides and studio details come from the admin panel. The services list and the built-in fallbacks are
in **`lib/content.ts`**.

- `components/Motion.tsx`: cursor, page curtain, preloader, rolling text
- `scripts/make_bg.py`: the drawing-sheet page background (day + night SVGs in `public/images/bg-*.svg`)

## Performance

- No 3D. The hero images are served responsive by `next/image` (AVIF/WebP); day is preloaded.
- The day/night switch is an opacity cross-fade (composited), not a repaint.
- Animations use transforms and opacity. Reveals use one IntersectionObserver, and parallax is set up in idle time.
- `prefers-reduced-motion` is respected (the day/night fade still plays, as a colour change).

## Stack

Next.js 16 · React 19 · TypeScript · Supabase · GSAP + ScrollTrigger · Lenis · Python (Pillow, NumPy) · self-hosted Inter Tight & Instrument Serif

## Contact form

`app/api/contact/route.ts` validates enquiries. Connect an email provider (Resend, Postmark…) at the `TODO`.
