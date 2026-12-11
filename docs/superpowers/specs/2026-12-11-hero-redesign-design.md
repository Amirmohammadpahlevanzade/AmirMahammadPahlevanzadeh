# Hero Section Redesign — Short Design Specification

**Date:** 2026-12-11  
**Status:** Approved by user  
**Target:** `src/components/sections/Hero.tsx` and supporting assets/layout

## 1. Intent & Why
Transform the portfolio Hero from a boxed 7/5 split section (currently falling back to an `AP` monogram alongside a standalone SVG card) into an Awwwards-caliber, full-bleed atmospheric editorial stage anchored by two new studio portraits:
- Wide landscape (`1672x941`): `Moody Tech Portrait with Blue Rim Light.png` — obsidian negative space on the left, portrait framed on the right-center with cool blue rim lighting.
- Vertical portrait (`1024x1536`): `Cinematic Portrait in Blue Shadow.png` — vertical framing suited for mobile viewports (`< 768px`).

## 2. Goals, Non-Goals, and Anti-Goals
- **Goals:**
  - Responsive `<picture>` art direction using optimized WebP portraits under `public/images/` (landscape on desktop/tablet, vertical on mobile) without obscuring the subject's face.
  - Kinetic masked headline reveal, cursor-reactive blue rim spotlight and subtle layer parallax (`motion/react`), and a minimalist ambient topology mesh + frosted-glass telemetry dock displaying verified engineering pillars.
  - Seamless visual integration in both Dark Mode (`#060b14`) and Light Mode (`#f8fafc`), keeping a dedicated dark editorial stage (`#040812`) for the hero so typography contrast and portrait rim-lighting remain crisp across themes.
- **Non-Goals:**
  - Redesigning downstream sections (`About` through `Contact`) or `Navbar`.
  - Adding WebGL/Three.js or new npm runtime dependencies.
- **Anti-Goals:**
  - Fabricating unverified metrics (e.g., fake uptime percentages or latency numbers).
  - Breaking `HeroProps` (`hasProfilePhoto`, `hasResumeFile`), the `onError` initials fallback, or `prefers-reduced-motion` accessibility.

## 3. Constraints
- Stack: React 19, Vite 8 (`virtual:public-assets`), Tailwind CSS v4, `motion/react`, Lucide icons, Vitest + Testing Library.
- Existing tests in `src/components/sections/__tests__/Hero.test.tsx` expect `alt="${siteConfig.identity.name} portrait"`, `src === siteConfig.links.profilePhoto`, initials fallback when `hasProfilePhoto={false}` or on image error, and hidden `Resume` link when `hasResumeFile={false}`.
- Must pass `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
- All displayed copy, roles, and node labels must come strictly from verified `src/content/*` data.

## 4. Approaches Considered
1. **Full-Bleed Cinematic Editorial Stage (Selected):** Lift `<Hero />` above the `max-w-6xl` container in `App.tsx` so the dark portrait stage spans full viewport width (`min-h-[calc(100svh-4rem)]`), placing kinetic typography in the obsidian left negative space, cursor-reactive lighting on the portrait rim, and evolving the network topology into an ambient background mesh + compact bottom telemetry dock.
2. **Split Architectural Frame (Rejected):** Keep the 7/5 split grid and swap or toggle the right column between portrait and `TopologyGraphic`. Preserves previous geometry but wastes the wide composition's natural negative space and reduces editorial scale.

## 5. Architecture & Key Decisions
- **Asset Pipeline:** Convert both source PNGs via `ffmpeg` into optimized WebP assets in `public/images/` (`hero-portrait-wide.webp`, `hero-portrait-mobile.webp`) while keeping PNG fallbacks or direct WebP paths configured in `siteConfig.links` (`profilePhoto`, `profilePhotoMobile`).
- **Layout Wrapper:** In `src/App.tsx`, render `<Hero />` outside the `max-w-6xl` section container (with an internal `max-w-6xl` content container inside `Hero`) so the hero stage bleeds edge-to-edge while `About`–`Contact` keep their exact container alignment. In Light Mode, frame the dark hero stage cleanly with a refined bottom border/transition into `#f8fafc`.
- **Interactive Telemetry Mesh (`HeroTopologyMesh.tsx`):** Lightweight pure-SVG ambient mesh positioned across the dark left/upper canvas with subtle traveling signal pulses and node coordinates (`Core Network`, `Security`, `Virtualization`, `Infrastructure`, `Backup`), respecting `useReducedMotion()`.
- **Telemetry Dock:** Compact glassmorphic bar at the bottom of the hero stage presenting verified context: current role (`ACO Battery`), location (`Iran`), and active domain focus pills (`Core Network`, `Virtualization`, `Security`, `Backup`) plus a subtle scroll cue.
- **Accessibility & Motion:** Disable pointer parallax, spotlight tracking, and packet pulses when `prefers-reduced-motion` is active or on non-fine pointers; guard `window.matchMedia` for jsdom compatibility.
