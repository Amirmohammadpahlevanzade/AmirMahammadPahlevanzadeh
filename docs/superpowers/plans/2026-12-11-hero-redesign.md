# Hero Section Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the portfolio Hero section into an Awwwards-grade full-bleed dark editorial stage featuring responsive studio portraits, cursor-reactive blue rim lighting/parallax, kinetic typography, and an ambient network topology mesh + telemetry dock.

**Architecture:** Lift `<Hero />` out of the `max-w-6xl` page wrapper in `src/App.tsx` so the dark `#040812` stage spans full viewport width while internal content aligns to `max-w-6xl`. Serve optimized wide/mobile WebP portraits from `public/images/` via `<picture>`, pair kinetic masked typography in the left obsidian negative space with a dedicated SVG ambient topology mesh (`HeroTopologyMesh.tsx`) and a bottom glass telemetry dock, and preserve all `hasProfilePhoto` / `onError` / `hasResumeFile` fallback contracts.

**Tech Stack:** React 19, TypeScript, Vite 8 (`virtual:public-assets`), Tailwind CSS v4, `motion/react`, Lucide icons, Vitest + React Testing Library, `ffmpeg` (asset optimization).

**Spec:** [2026-12-11-hero-redesign-design.md](file:///home/soheil/antigravity/Amir-Pahlevanzadeh-%E2%80%94-Network-Engineer/docs/superpowers/specs/2026-12-11-hero-redesign-design.md)

## Global Constraints
- Preserve existing `HeroProps` (`hasProfilePhoto: boolean`, `hasResumeFile: boolean`, optional `hasMobilePhoto?: boolean`) and `onError` initials (`AP`) fallback behavior.
- Maintain `prefers-reduced-motion` compliance across all animations, cursor parallax, spotlight effects, and SVG signal pulses.
- Keep `Hero` readable and visually coherent in both Dark Mode (`#060b14` page) and Light Mode (`#f8fafc` page) via a self-contained dark editorial stage (`#040812`) with explicit light foreground tokens inside the stage.
- Use strictly verified facts from `src/content/*` — zero fabricated metrics or claims.
- All checks (`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`) must pass after final edits.

## Review Focus
- **Missing or broken portrait asset (`hasProfilePhoto={false}` or `img` `onError`)**: Must hide `<picture>` cleanly and display an intentional atmospheric `AP` monogram fallback without layout collapse.
- **Light Mode transition**: Switching to Light Mode must not render washed-out light text on `#f8fafc` or a harsh visual seam; the hero stage stays dark with accessible text contrast (`>= 4.5:1`) and transitions cleanly to the light `About` section.
- **jsdom / SSR `window.matchMedia` absence**: Pointer-capability checks (`(pointer: fine)`) in `Hero.tsx` must guard `typeof window.matchMedia === 'function'` so unit tests never throw.
- **Mobile portrait framing (`< 768px`)**: `<picture>` must switch to `hero-portrait-mobile.webp` with vertical vignette/scrim so the face remains uncovered in the upper/center zone while headline + CTAs remain crisp.
- **Reduced motion (`useReducedMotion()`)**: When reduced motion is requested, kinetic reveals render immediately at `opacity: 1`, cursor tracking is inert, and SVG packet pulses are omitted.

---

### Task 1: Optimize Portraits into `public/images/` and Update Site Config

**Files:**
- Create: `public/images/hero-portrait-wide.webp` (from `Moody Tech Portrait with Blue Rim Light.png`)
- Create: `public/images/hero-portrait-mobile.webp` (from `Cinematic Portrait in Blue Shadow.png`)
- Modify: `src/content/site.ts:25-35,97-106`
- Modify: `src/App.tsx:16-68`

**Interfaces:**
- Produces in `src/content/site.ts`: `SiteConfig.links.profilePhoto: string` (`'/images/hero-portrait-wide.webp'`) and `SiteConfig.links.profilePhotoMobile: string` (`'/images/hero-portrait-mobile.webp'`).
- Consumes in `src/App.tsx`: `publicAssetExists(siteConfig.links.profilePhoto)` and `publicAssetExists(siteConfig.links.profilePhotoMobile)`, passing `hasProfilePhoto`, `hasMobilePhoto`, `hasResumeFile` to `<Hero />`.

- [ ] **Step 1: Convert source PNG portraits to optimized WebP assets in `public/images/`**

Run `ffmpeg` to generate high-quality WebP assets (`hero-portrait-wide.webp` at max width `1672` and `hero-portrait-mobile.webp` at max width `1024`) in `public/images/`, keeping file sizes fast for LCP while preserving the deep dark gradients and blue rim detail without banding.

Run:
```bash
mkdir -p public/images && \
ffmpeg -y -i "Moody Tech Portrait with Blue Rim Light.png" -c:v libwebp -quality 88 -compression_level 6 public/images/hero-portrait-wide.webp && \
ffmpeg -y -i "Cinematic Portrait in Blue Shadow.png" -c:v libwebp -quality 88 -compression_level 6 public/images/hero-portrait-mobile.webp && \
ls -lh public/images/
```
Expected: Both `.webp` files created in `public/images/`, significantly smaller than 1.8 MB each.

- [ ] **Step 2: Update `SiteConfig` in `src/content/site.ts` and asset check + full-bleed slot in `src/App.tsx`**

Update `SiteConfig['links']` in `src/content/site.ts` to add `profilePhotoMobile: string`, set `profilePhoto: '/images/hero-portrait-wide.webp'`, and `profilePhotoMobile: '/images/hero-portrait-mobile.webp'`.
Update `src/App.tsx` to compute `hasMobilePhoto = publicAssetExists(siteConfig.links.profilePhotoMobile)` and render `<Hero hasProfilePhoto={hasProfilePhoto} hasMobilePhoto={hasMobilePhoto} hasResumeFile={hasResumeFile} />` directly inside `<main id="main-content" className="flex-1">` above the `<div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">` wrapper for `<About />`..`<Contact />`.

- [ ] **Step 3: Verify TypeScript compilation and Vite public asset manifest**

Run: `npm run typecheck` (note: will briefly remind us if `HeroProps` needs `hasMobilePhoto` — wait until Task 3 or add optional `hasMobilePhoto?: boolean` cleanly when updating `Hero.tsx`; if checking after Task 3, verify together).

---

### Task 2: Build Ambient Network Topology Mesh Component (`HeroTopologyMesh.tsx`)

**Files:**
- Create: `src/components/graphics/HeroTopologyMesh.tsx`

**Interfaces:**
- Produces: `export function HeroTopologyMesh({ className }: { className?: string }): JSX.Element`

- [ ] **Step 1: Implement `HeroTopologyMesh` in `src/components/graphics/HeroTopologyMesh.tsx`**

Create a lightweight, decorative (`aria-hidden="true"`) SVG topology mesh using `motion/react` and `useReducedMotion()`:
- Architectural hairline arcs, concentric subtle rings, and clean node-to-node routing vectors positioned to complement the dark left/upper stage without cluttering the right-side portrait face.
- Subtle traveling cyan (`#22d3ee`) and indigo (`#818cf8`) signal pulses along select edges, completely skipped when `useReducedMotion()` is `true`.
- Export `HERO_TOPOLOGY_PILLARS` (verified domain labels: `'Core Network'`, `'Virtualization'`, `'Security'`, `'Backup'`) or keep node definitions cleanly typed inside the component.

---

### Task 3: Redesign `Hero.tsx` as a Full-Bleed Cinematic Editorial Stage

**Files:**
- Modify: `src/components/sections/Hero.tsx`
- Modify: `src/components/sections/__tests__/Hero.test.tsx`

**Interfaces:**
- Produces: `export function Hero({ hasProfilePhoto, hasMobilePhoto, hasResumeFile }: HeroProps): JSX.Element` where `hasMobilePhoto?: boolean` defaults to `hasProfilePhoto`.
- Consumes: `siteConfig`, `aboutContent`, `HeroTopologyMesh`, `Button`, `motion/react` (`useMotionValue`, `useSpring`, `useTransform`, `useReducedMotion`).

- [ ] **Step 1: Update `src/components/sections/__tests__/Hero.test.tsx` to cover new redesign behaviors alongside existing contracts**

Keep all 3 existing tests (initials fallback when `hasProfilePhoto={false}`, `portrait` `img` `src` + `onError` fallback to initials, hidden `Resume` when `hasResumeFile={false}`) and add tests for:
1. Renders responsive `<source>` for mobile portrait (`siteConfig.links.profilePhotoMobile`) when `hasProfilePhoto` and `hasMobilePhoto` are `true`, and hides `<source>` when `hasMobilePhoto={false}`.
2. Renders the telemetry dock with verified role (`siteConfig.identity.currentRoleBadge`) and location (`siteConfig.identity.location`) and `Resume` link when `hasResumeFile={true}` and `links.resumeUrl` is set (or verify telemetry dock role/location + scroll cue).
3. Does not throw when `window.matchMedia` is undefined (jsdom) and renders cleanly under pointer events (`fireEvent.mouseMove`).

- [ ] **Step 2: Run Hero tests to verify failing expectations on new behaviors**

Run: `npx vitest run src/components/sections/__tests__/Hero.test.tsx`
Expected: New test assertions FAIL against the old `Hero.tsx`.

- [ ] **Step 3: Implement the redesigned `Hero.tsx`**

Implement the full-bleed dark editorial Hero stage (`bg-[#040812] text-slate-100`):
- **Stage Geometry & Light-Mode Harmony:** Full-width section (`relative overflow-hidden border-b border-border bg-[#040812] text-slate-100`) with `min-h-[calc(100svh-4rem)]` (`lg:min-h-[680px] lg:max-h-[860px]`) and an inner `mx-auto flex w-full max-w-6xl flex-col justify-between px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20`.
- **Responsive Art Direction (`<picture>`):**
  - When `showProfilePhoto`: render `<picture>` inside an absolute background layer (with subtle spring parallax `x`/`y` on fine-pointer desktop when motion is enabled).
  - `<source media="(max-width: 767px)" srcSet={links.profilePhotoMobile} type="image/webp" />` when `hasMobilePhoto && Boolean(links.profilePhotoMobile)`
  - `<img src={links.profilePhoto} alt={`${identity.name} portrait`} loading="eager" fetchPriority="high" referrerPolicy="no-referrer" onError={() => setPhotoFailed(true)} className="h-full w-full object-cover object-[center_22%] md:object-[72%_center] lg:object-[78%_center]" />`
  - **Multi-stop Directional Vignette:**
    - Desktop horizontal scrim: `linear-gradient(90deg, #040812 0%, rgba(4,8,18,0.94) 34%, rgba(4,8,18,0.55) 56%, rgba(4,8,18,0.12) 82%, rgba(4,8,18,0.38) 100%)` so left typography sits on pure deep obsidian while the portrait and blue rim glow shine cleanly on the right.
    - Mobile vertical scrim: bottom-up & top-down gradient protecting the upper badge and lower headline/CTAs while keeping the face clear.
  - **Fallback (`!showProfilePhoto`):** Render a refined obsidian atmospheric monogram emblem (`{identity.initials}`) anchored in the right visual stage alongside subtle cyan radial rings so the fallback looks intentional and satisfies `Hero.test.tsx`.
- **Cursor-Reactive Blue Rim Spotlight & Parallax:**
  - Track pointer position within the `<section>` using `useMotionValue` + `useSpring` (only active when `!prefersReducedMotion` and `typeof window.matchMedia === 'function' && window.matchMedia('(pointer: fine)').matches`).
  - Drive a dynamic subtle cyan/blue radial aura (`radial-gradient`) positioned smoothly around the cursor/rim area and subtle `translate3d` depth offset between the portrait layer and foreground content.
- **Kinetic Masked Typography & Actions (Left Column, `max-w-2xl`):**
  - Live-style monospace NOC eyebrow pill (`SYS.NODE // NETWORK ENGINEER` + pulsing cyan dot + `Iran`).
  - Masked line-by-line staggered reveal for `<h1>` (`Amir` / `Pahlevanzadeh`) in `Plus Jakarta Sans` (`text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-[-0.03em] leading-[0.98]`).
  - Concise positioning summary (`aboutContent.headlineSummary`) with high-contrast `text-slate-300`.
  - Action row: high-contrast cyan primary CTA (`Get in touch`), frosted dark-glass secondary CTA (`View certifications`), and conditional `Resume` outline button when `hasResumeFile && links.resumeUrl`.
- **Bottom Telemetry Dock:**
  - Compact frosted-glass bar (`rounded-xl border border-white/10 bg-[#07101f]/75 backdrop-blur-md`) spanning the bottom of the stage with:
    - Current role (`ACO Battery` badge via `Briefcase` icon)
    - Verified architecture node pills (`Core Network`, `Virtualization`, `Security`, `Backup`) with subtle cyan/indigo status dots
    - Refined `SCROLL // 01` cue linking smoothly to `#about` (`hidden sm:inline-flex`).

- [ ] **Step 4: Run Hero tests and full test suite**

Run: `npm test`
Expected: All test files pass (`Hero.test.tsx` + all existing 6 test files).

---

### Task 4: Full Static Verification & Live Visual Inspection (Desktop, Mobile, Dark & Light Modes)

**Files:**
- Verify all modified files; no planned edits unless visual/a11y inspection uncovers an issue.

- [ ] **Step 1: Run TypeScript, ESLint, and production build checks**

Run: `npm run typecheck && npm run lint && npm run build`
Expected: Exit code `0` on all three commands with zero errors or warnings.

- [ ] **Step 2: Visual verification in real headless browser via Playwright/dev server**

Start `npm run dev` (or `npm run preview`) and inspect rendered screenshots across:
1. Desktop Dark Mode (`1440x900`) — verify wide portrait framing, typography contrast, telemetry dock alignment, and zero face obstruction.
2. Desktop Light Mode (`1440x900`) — toggle theme and verify dark editorial hero stage contrast and clean transition into `#about`.
3. Mobile Dark Mode (`390x844`) — verify `<picture>` swaps to the vertical portrait, zero horizontal overflow, legible text/buttons, and balanced spacing.

- [ ] **Step 3: Review diff and commit**

Run `git status` and `git diff --stat` to ensure no stray temporary files remain and clean assets/source are ready.
