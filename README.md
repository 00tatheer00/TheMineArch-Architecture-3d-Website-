<div align="center">

  <img src="public/images/logo-icon.png" alt="TheMineArch Studio Logo" width="70" />

  # TheMineArch
  ### Architecture & 3D Interior Studio

  <p align="center">
    A luxury, cinematic, high-performance architecture and interior design agency web experience.<br />
    Engineered with <strong>Next.js 16</strong>, <strong>React 19</strong>, <strong>TypeScript</strong>, <strong>GSAP</strong>, and a bespoke <strong>Vanilla CSS Design System</strong>.
  </p>

  <p align="center">
    <a href="#-features">Features</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-quick-start">Quick Start</a> •
    <a href="#-navigation-controls">Navigation</a> •
    <a href="#-project-structure">Structure</a> •
    <a href="#-configuration">Customization</a>
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/GSAP-3-88CE02?style=for-the-badge&logo=greensock&logoColor=white" alt="GSAP 3" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/License-MIT-amber.svg?style=for-the-badge" alt="License MIT" />
  </p>

</div>

---

## 📸 Preview

<div align="center">
  <img src="public/images/hero-bg.jpg" alt="TheMineArch Hero Preview" width="100%" style="border-radius: 8px; border: 1px solid rgba(255,255,255,0.1);" />
</div>

---

## 🌟 Overview

**TheMineArch** is an editorial, immersive digital portfolio tailored for high-end architectural studios, interior designers, and 3D visualization artists. 

Instead of traditional, disjointed page loads or generic scroll bars, TheMineArch features a custom **cinematic full-viewport slider engine** driven by GreenSock (GSAP). Every interaction—from subtle ambient background zooms and staggered typography reveals to animated numeric stat counters and crossfading project galleries—is tuned for 60fps hardware acceleration and editorial refinement.

---

## ✨ Key Features

- 🎬 **Cinematic Full-Page Viewport Engine**:
  - Custom `useFullPageScroll` React hook controlling smooth vertical viewport transitions via GSAP (`power3.inOut`).
  - Trackpad micro-wheel delta accumulator prevents accidental skipping and ensures natural trackpad response.
  - Full keyboard accessibility (`ArrowUp`/`ArrowDown`, `PageUp`/`PageDown`, `Home`, `End`).
  - Touch-swipe support for iOS/Android devices.
  - Automatic `prefers-reduced-motion` detection and graceful degradation.

- 💎 **Luxury Aesthetic & Design Tokens**:
  - Deep carbon dark mode (`#1b1b1b`, `#141414`) accented with warm luxury amber/bronze (`#e8a849`).
  - Sophisticated typography pairing: **Yeseva One** (editorial serif headings) and **Roboto** (clean, modernist body text).
  - Ambient backdrops with subtle scale-down zoom effects on section enter.

- ⚡ **Interactive Micro-Interactions**:
  - **Dynamic Left Label**: Animated vertical section tracker with GSAP crossfade upon section switch.
  - **Luminous Dot Navigation**: Floating right-hand pagination dots with active glow states and instant jump triggers.
  - **Animated Metric Counters**: Staggered GSAP count-up tweens for studio milestones (Years, Awards, Projects).
  - **Interactive Project Carousel**: Crossfading background galleries with synchronized headline transitions.

- ⏳ **Bespoke Preloader**:
  - Branded startup screen with animated progress bar and smooth GSAP alpha fade-out transition.

- 📱 **Responsive & Mobile Ready**:
  - Seamless layout adaptation from 4K/ultra-wide screens down to mobile viewports.
  - Integrated mobile hamburger drawer navigation.

- 🚀 **Next-Gen Architecture**:
  - Built on **Next.js 16** App Router with Turbopack for lightning-fast compilation.
  - Powered by **React 19** and strict **TypeScript 5**.
  - Optimized images via `next/image` with adaptive sizes and priority LCP handling.

---

## 🏛️ Sections Walkthrough

The site is orchestrated across seven curated full-screen sections:

| # | Section | Description |
|---|---|---|
| **01** | **Introduce (Hero)** | Hero showcase with ambient zoom background, staggered typographic reveals, and decorative gold dividing lines. |
| **02** | **Services** | Studio specializations in *Architecture*, *Interior*, *Landscape*, and *Building*, highlighted by years-of-experience counter. |
| **03** | **Featured Works** | Interactive gallery slider presenting flagship projects with crossfade imagery and metadata tags (*Spain Interior*, *Modern House*, *Office Design*). |
| **04** | **About Studio** | Design philosophy, studio history, editorial portraiture, and live count-up stats (Awards, Years, Completed Projects). |
| **05** | **Testimonials** | High-profile client quotes with custom SVG typography accents and leadership endorsements. |
| **06** | **News / Blog** | Editorial articles covering architectural design trends, global studio awards, and sustainable materials. |
| **07** | **Contact** | Direct inquiry form, studio headquarters (Melbourne, Australia), contact email, phone, and ambient lamp backdrop. |

---

## 🎮 Navigation Controls

The entire experience can be navigated effortlessly using any input method:

| Input Method | Action | Behavior |
|---|---|---|
| **Mouse Wheel / Trackpad** | Scroll Up / Down | Intelligently accumulates delta before triggering smooth viewport swap |
| **Keyboard `↓` / `PageDown`** | Next Section | Transitions to the next section with easing |
| **Keyboard `↑` / `PageUp`** | Previous Section | Transitions to the preceding section with easing |
| **Keyboard `Home`** | Jump to Start | Instantly glides to Section 1 (*Hero*) |
| **Keyboard `End`** | Jump to End | Instantly glides to Section 7 (*Contact*) |
| **Right Dot Navigation** | Click any dot | Direct transition to target section |
| **Mobile / Touch** | Swipe Up / Down | Vertical gesture-driven section transition |

---

## 🛠️ Tech Stack

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **Framework** | [Next.js](https://nextjs.org/) | `^16.3.4` | App Router, SSR, Turbopack, Image optimization |
| **Library** | [React](https://react.dev/) | `^19.2.8` | Component state management & hooks |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | `^5.x` | Strict type safety across components and hooks |
| **Motion Engine** | [GSAP](https://greensock.com/gsap/) | `^3.15.0` | Timeline animations, counters, and viewport translation |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + Vanilla CSS | `^4.x` | Custom CSS design tokens, responsive breakpoints, utilities |
| **Fonts** | Google Fonts via `next/font` | - | *Yeseva One* (editorial serif) & *Roboto* (modern sans-serif) |
| **Linter** | ESLint | `^9.x` | Code quality and Next.js recommended standards |

---

## 📁 Project Structure

```
theminearch/
├── public/
│   └── images/                 # High-resolution architectural assets & logos
│       ├── about-bg.jpg        # Studio workspace photo
│       ├── contact-bg.jpg      # Contact section background
│       ├── hero-bg.jpg         # Hero section wallpaper
│       ├── logo-full.png       # Complete studio wordmark
│       ├── logo-icon.png       # Studio monogram icon
│       ├── project-1.jpg       # Spain Interior showcase
│       ├── project-2.jpg       # Modern House showcase
│       └── project-3.jpg       # Executive Office showcase
├── src/
│   ├── app/
│   │   ├── globals.css         # Design system tokens, fullpage layout & component styles
│   │   ├── layout.tsx          # Root layout with font definitions & OpenGraph metadata
│   │   └── page.tsx            # Main viewport orchestrator & fullpage composition
│   ├── components/
│   │   ├── About/              # Studio history & animated statistics counters
│   │   ├── Contact/            # Inquiry form & studio contact details
│   │   ├── FeaturedWorks/      # Interactive project slider with crossfade transitions
│   │   ├── Header/             # Top navigation bar, logo & social icons
│   │   ├── Hero/               # Hero landing section with typography animations
│   │   ├── News/               # Editorial articles & blog grid
│   │   ├── Preloader/          # Branded startup loading screen
│   │   ├── Services/           # Studio capabilities & experience metrics
│   │   └── Testimonials/       # Client quotes & editorial typography
│   └── hooks/
│       └── useFullPageScroll.ts# GSAP-powered fullpage scroll & gesture navigation hook
├── next.config.ts              # Next.js configuration
├── package.json                # Project dependencies & scripts
├── tsconfig.json               # TypeScript configuration
└── README.md                   # Project documentation
```

---

## 🚀 Quick Start

### Prerequisites

Ensure you have **Node.js 18.18+** or **Node.js 20+** installed:

```bash
node -v
npm -v
```

### 1. Clone the Repository

```bash
git clone https://github.com/00tatheer00/TheMineArch-Architecture-3d-Website-.git
cd TheMineArch-Architecture-3d-Website-
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to experience the site.

### 4. Build for Production

To create an optimized production bundle:

```bash
npm run build
npm run start
```

### 5. Linting

Verify code quality with ESLint:

```bash
npm run lint
```

---

## 🎨 Customization & Configuration

### Color Palette & Typography

Design variables are centralized in [`src/app/globals.css`](src/app/globals.css):

```css
:root {
  --color-bg: #1b1b1b;              /* Primary background */
  --color-bg-dark: #141414;         /* Deep background */
  --color-bg-section: #1e1e1e;      /* Section surfaces */
  --color-accent: #e8a849;          /* Gold / Amber accent */
  --color-accent-hover: #d4952f;    /* Hover accent */
  --color-text: #ffffff;            /* High-contrast text */
  --color-text-secondary: rgba(255, 255, 255, 0.7);
  --color-border: rgba(255, 255, 255, 0.1);

  --font-heading: 'Yeseva One', serif;
  --font-body: 'Roboto', sans-serif;
}
```

### Modifying Featured Works

Projects in the showcase slider can be customized directly in [`src/components/FeaturedWorks/FeaturedWorks.tsx`](src/components/FeaturedWorks/FeaturedWorks.tsx):

```ts
const PROJECTS = [
  {
    title: "Spain\nInterior",
    desc: "Projects for domestic and international corporations across finance, retail, and hospitality.",
    image: "/images/project-1.jpg",
    date: "MAY 2020",
    category: "BRANDING",
  },
  // Add or update projects here...
];
```

### Adjusting Scroll Velocity & Transition Speed

Scroll duration and easing curves can be adjusted in [`src/app/page.tsx`](src/app/page.tsx) or in [`src/hooks/useFullPageScroll.ts`](src/hooks/useFullPageScroll.ts):

```ts
const { activeSection, goToSection } = useFullPageScroll({
  totalSections: 7,
  transitionDuration: 1000, // Duration in milliseconds (default: 1000ms)
  containerRef,
});
```

---

## ⚡ Performance & Optimization Highlights

- **GPU Acceleration**: All section transitions and reveals use CSS `transform: translate3d()` and `opacity` properties, avoiding layout reflows and repaints.
- **Turbopack Powered**: Instant HMR and ultra-fast builds via Next.js 16 Turbopack engine.
- **Next Font Optimization**: Google Fonts are preloaded with zero layout shift (`display: swap`).
- **Clean Component Architecture**: Modular component structure with zero external CSS UI dependencies for minimal bundle weight.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m "Add some AmazingFeature"`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — feel free to use it for personal or commercial architectural projects.

---

<div align="center">
  <sub>Crafted with passion for architecture and digital craft • <strong>TheMineArch Studio © 2026</strong></sub>
</div>
