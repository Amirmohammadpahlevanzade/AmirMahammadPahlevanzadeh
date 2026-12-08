# Design Spec: Migrate Portfolio from Next.js to Pure React (Vite + TypeScript)

**Date:** 2026-12-08  
**Status:** Draft (Pending User Approval)  
**Scope:** Full removal of Next.js and migration to a pure client-side React SPA using Vite + React 19 + TypeScript + Tailwind CSS v4.

---

## 1. Intent & Why

The portfolio website for Amir Pahlevanzadeh (Network Engineer) is currently built on Next.js 15 (App Router), even though the site is a single-page portfolio whose UI and data already live in React components and static TypeScript modules under `content/`. The user explicitly wants **no Next.js—only React**, so the project can be developed, built, and deployed as a pure client-side React application without Next.js framework conventions, server runtime, or Next-specific APIs.

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Remove `next`, `next-themes`, `eslint-config-next`, `next.config.ts`, `next-env.d.ts`, and the `app/` directory completely.
- Re-platform the project onto **Vite + React 19 + TypeScript** with a standard `index.html` + `src/` layout.
- Preserve 100% of the visual design, typography, dark/light theme tokens, animations (`motion`), accessibility behaviors, Radix UI dialog, React Hook Form + Zod validation, and all portfolio data in `content/`.
- Replace all Next.js-coupled pieces (`next/font/google`, `next/image`, `next-themes`, `app/actions/contact.ts`, Node `fs` asset checks in `lib/assets.ts`, and `app/` metadata routes) with pure React / browser equivalents.
- Produce a clean static bundle (`dist/`) via `npm run build`, passing TypeScript typechecking, ESLint, and live browser verification.

### Non-Goals
- Redesigning the visual layout, colors, copy, or section structure.
- Converting TypeScript to plain JavaScript (Approach 1 keeps TypeScript).
- Adding a custom backend server or database for the contact form.
- Deleting existing static assets in `public/assets/`.

### Anti-Goals
- Leaving lingering Next.js dependencies, `'use client'`/`'use server'` directives, or `process.env.NEXT_PUBLIC_*` references behind.
- Breaking the dark-mode default with a white flash on initial load (FOUC).
- Generating 404 console errors on initial page load for optional certificate images that have not been added yet.

## 3. Constraints

- **Runtime/Package Manager:** Node `v22.23.5` and `npm` are available in the workspace (`bun` is not installed). Update `package.json` and generate a valid `npm` install/build workflow.
- **Styling:** Retain Tailwind CSS v4 (`@tailwindcss/vite` or PostCSS `@tailwindcss/postcss`) and `tw-animate-css` with all tokens in `globals.css`.
- **Content Integrity:** Keep all factual data in `content/{about,certifications,education,experience,site,skills}.ts` unchanged, except updating Next-specific strings/env lookups (`builtWithLabel: 'Built with React'`, `import.meta.env.VITE_SITE_URL`).
- **Optional Assets:** `siteConfig.links.profilePhoto` is `'/images/profile.jpg'` (which currently does not exist in `public/`) and certificate previews at `/public/certs/<slug>.png` are also optional. Missing optional assets must gracefully fall back without breaking layout or showing broken image icons.

## 4. Approaches Considered

1. **Approach 1 (Selected): Vite + React 19 + TypeScript**
   - Migrates the app from Next.js App Router (`app/`) to Vite (`index.html` + `src/`), preserving all TypeScript types, Tailwind CSS v4, Radix UI, Motion, React Hook Form, and Zod.
   - Replaces Next-only primitives (`next/image`, `next/font`, `next-themes`, Server Actions, `fs` checks) with lightweight browser/React equivalents.
   - **Trade-off:** Fastest, lowest-risk migration that preserves full type safety across `content/*` and UI components while producing a framework-free React SPA (`dist/`).
2. **Approach 2 (Rejected): Vite + React + JavaScript (No TypeScript)**
   - Strips TypeScript and converts all `.ts`/`.tsx` files to `.js`/`.jsx`.
   - **Trade-off:** Loses compile-time validation on portfolio content schemas, component props, and Zod form types, adding unnecessary rewrite risk for no runtime benefit.

## 5. Architecture & Technical Decisions

### 5.1 Project Structure
Reorganize into standard Vite layout with `@/*` mapped to `./src/*`:
- `index.html` — Root HTML document, static SEO meta tags, Google Fonts stylesheet, and pre-paint dark-mode initialization script.
- `vite.config.ts` — `@vitejs/plugin-react`, `@tailwindcss/vite` (or PostCSS), and `@` alias to `./src`.
- `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` — Strict TypeScript config for Vite (`jsx: "react-jsx"`, `types: ["vite/client"]`, `@/* -> ./src/*`).
- `eslint.config.js` — Standard React + TypeScript ESLint flat config (`@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`), replacing `eslint-config-next`.
- `src/main.tsx` — Mounts `<App />` into `#root` and imports `./styles/globals.css`.
- `src/App.tsx` — Renders the application shell (`ThemeProvider`, skip-to-content link, topology grid background, `Navbar`, `<main>` with `Hero`, `About`, `Experience`, `Skills`, `Certifications`, `Education`, `Contact`, and `Footer`).
- `src/components/`, `src/content/`, `src/hooks/`, `src/lib/` — Migrated from root directories with `'use client'` directives removed.
- `public/` — Retained at root (`public/assets/...`, plus static `public/robots.txt`).
- `components.json` — Updated for Vite (`"rsc": false`, `"css": "src/styles/globals.css"`).

### 5.2 Fonts & Styling (`index.html` + `src/styles/globals.css`)
- Load `Inter` (400, 500, 600, 700), `Plus Jakarta Sans` (500, 600, 700), and `JetBrains Mono` (400, 500) in `index.html` via Google Fonts `<link>`.
- Update `--font-sans`, `--font-display`, and `--font-mono` in `src/styles/globals.css` so they resolve directly to `'Inter'`, `'Plus Jakarta Sans'`, and `'JetBrains Mono'` (no `next/font` CSS variable classes needed).
- Preserve all theme tokens (`:root`, `.dark`), `.bg-topology-grid`, reduced-motion rules, and focus-visible outlines identically.

### 5.3 Theme Provider & Toggle (`ThemeProvider.tsx`, `ThemeToggle.tsx`)
- Replace `next-themes` with a custom React Context (`ThemeProvider`) supporting `'dark' | 'light'`, defaulting to `'dark'`, and persisting user choice under `localStorage.getItem('theme')`.
- Synchronize `.dark` class and `color-scheme` on `document.documentElement`.
- Add a tiny synchronous `<script>` in `index.html` `<head>` before stylesheets/app script so `.dark` is applied before first paint (avoiding light-to-dark flash).
- Keep `<MotionConfig reducedMotion="user">` inside `ThemeProvider`.
- Update `ThemeToggle.tsx` to consume `useTheme()` from the new context.

### 5.4 Images & Optional Public Assets (`Hero.tsx`, `CertificationsExplorer.tsx`, `Certifications.tsx`)
- Remove `next/image` imports and Node `fs` imports from browser code.
- **Build/Dev-Time Public Asset Check (Our Call):** Replace the Next.js server-side `lib/assets.ts` (`fs.statSync`) with a lightweight Vite virtual module plugin (`virtual:public-assets`) in `vite.config.ts` that scans `public/` at build/dev time and exports `publicAssetExists(publicPath: string): boolean`. This preserves the exact zero-404 behavior for optional `/images/profile.jpg` and `/certs/<slug>.png` slots without triggering `404` console errors on initial load.
- **Hero Profile Photo:** When `publicAssetExists(siteConfig.links.profilePhoto)` is true, render a standard `<img>` (`alt`, `referrerPolicy="no-referrer"`, `loading="eager"`, `className="h-full w-full object-cover"`), with an `onError` fallback to the `AP` initials avatar as defense-in-depth.
- **Hero Resume Button:** Render when `Boolean(siteConfig.links.resumeUrl.trim())` and `publicAssetExists(siteConfig.links.resumeUrl)` are true (currently empty in `content/site.ts`).
- **Certification Previews:** In `Certifications.tsx`, hydrate `previewImagePath` using `publicAssetExists(\`/certs/${entry.slug}.png\`)`. In `CertificationsExplorer.tsx`, render a standard `<img>` (`referrerPolicy="no-referrer"`, `className="h-full w-full object-contain"`) when `selectedEntry.previewImagePath` is present.

### 5.5 Contact Form (`src/lib/contact.ts`, `ContactForm.tsx`)
- Remove `app/actions/contact.ts` (`'use server'`).
- Create `src/lib/contact.ts` exporting `submitContactForm(rawValues: ContactFormValues): Promise<ContactActionResult>`:
  1. Validates `rawValues` with `contactFormSchema.safeParse(...)` and returns typed `fieldErrors` on failure.
  2. Checks `import.meta.env.VITE_CONTACT_ENDPOINT?.trim()`:
     - If configured, sends `POST` JSON (`{ name, email, message }`) with `Accept: application/json`, returning `{ ok: true }` on `2xx` or a clear error message otherwise.
     - If unconfigured (default), simulates a brief 250ms network delay and returns `{ ok: true }`, matching the existing stubbed behavior.

### 5.6 SEO, Metadata & Static Files
- Set `<title>`, `<meta name="description">`, `<meta name="theme-color">`, OpenGraph (`og:type`, `og:title`, `og:description`, `og:site_name`), and Twitter tags directly in `index.html` from `siteConfig`.
- **Social Card Image (Our Call):** Because `app/opengraph-image.tsx` relies on Next.js `ImageResponse` (`next/og`), remove it and set `<meta name="twitter:card" content="summary" />` in `index.html` rather than generating/committing a separate binary PNG (a static `public/og-image.png` can be added anytime later if needed).
- Keep `src/lib/seo.ts` (without `import type { Metadata } from 'next'`), using `import.meta.env.VITE_SITE_URL` instead of `process.env.NEXT_PUBLIC_SITE_URL`, and render the `<script type="application/ld+json">` Person schema in `App.tsx` using `buildPersonJsonLd()`.
- Replace `app/robots.ts` with static `public/robots.txt`. Remove `app/sitemap.ts` and `app/opengraph-image.tsx` (Next-only server routes; leave `public/robots.txt` clean without broken localhost sitemap URLs).

### 5.7 Dependencies Cleanup (`package.json`)
- **Remove:** `next`, `next-themes`, `eslint-config-next`, `autoprefixer` (if using `@tailwindcss/vite`), `@google/genai`, `firebase-tools` (unused template deps? **Builder note:** check whether `@google/genai` or `firebase-tools` should be removed or only Next.js packages — actually `@google/genai` and `firebase-tools` are unused AI Studio template artifacts; keeping `package.json` clean or removing Next packages is straightforward; let's explicitly remove Next-specific packages: `next`, `next-themes`, `eslint-config-next`, and add Vite equivalents: `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`). Let's also drop unused `autoprefixer` if `@tailwindcss/vite` handles Tailwind v4 directly, and remove `@google/genai` / `firebase-tools` since they are unused in any source file and came from the Next/AI Studio scaffold (`.env.example` can be updated to document `VITE_SITE_URL` and `VITE_CONTACT_ENDPOINT`).

## 6. What's Left to the Builder

- Exact Vite script names (`dev`, `build`, `preview`, `lint`, `typecheck`).
- Minor refactoring of `tsconfig` split (`tsconfig.json` + `tsconfig.app.json` + `tsconfig.node.json`) and `vite.config.ts` details.
- Choosing between `@tailwindcss/vite` vs `@tailwindcss/postcss` (either works cleanly with Tailwind v4; `@tailwindcss/vite` is the standard Vite integration).
- Verifying all interactive UI flows in a headless/live browser after building.
