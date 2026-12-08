# React (Vite + TypeScript) Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove Next.js completely from the portfolio project and rebuild it as a pure client-side React 19 + Vite + TypeScript SPA with identical design, animations, content, and functionality.

**Architecture:** Reorganize the Next.js App Router codebase (`app/`, root `components/`, `content/`, `hooks/`, `lib/`) into a standard Vite `index.html` + `src/` structure with `@/*` mapped to `./src/*`. Replace Next.js server/framework integrations (`next/font`, `next/image`, `next-themes`, `app/actions/contact.ts`, `node:fs` asset checks, and `app/` metadata routes) with Google Fonts `<link>`, standard `<img>`, a custom `ThemeProvider` context + pre-paint `index.html` script, client-side Zod + optional endpoint submission, a Vite `virtual:public-assets` plugin for zero-404 optional asset detection, and static `index.html` / `public/robots.txt` SEO.

**Tech Stack:** React 19, Vite 6, TypeScript 5.9, Tailwind CSS v4 (`@tailwindcss/vite`), `motion/react`, `@radix-ui/react-dialog`, `react-hook-form`, `zod`, `lucide-react`, Vitest + Testing Library (`jsdom`).

**Spec:** `docs/superpowers/specs/2026-12-08-react-vite-migration-design.md`

## Global Constraints

- Zero Next.js dependencies or symbols (`next`, `next-themes`, `eslint-config-next`, `next/image`, `next/font`, `next/og`, `'use client'`, `'use server'`, `process.env.NEXT_PUBLIC_*`).
- Keep TypeScript strict mode (`strict: true`), `@/*` path alias (`./src/*`), and Tailwind CSS v4 tokens unchanged.
- Preserve all factual portfolio data in `content/*` verbatim, updating only `builtWithLabel: 'Built with React'` and `import.meta.env.VITE_SITE_URL` in `src/content/site.ts`.
- Preserve dark-mode default (`'dark'`) with zero light-to-dark FOUC on initial load.
- Produce zero `404` console errors for missing optional assets (`/images/profile.jpg`, `/certs/<slug>.png`).
- Keep existing `public/assets/` files untouched.

## Review Focus

1. `localStorage` contains an invalid value (e.g., `'system'` or `'invalid'`) or `localStorage.getItem`/`setItem` throws -> `ThemeProvider` falls back to `'dark'` without throwing.
2. `siteConfig.links.profilePhoto` points to `'/images/profile.jpg'` which does not exist in `public/`, OR an image fails to load at runtime (`onError`) -> `Hero` displays the `'AP'` initials avatar cleanly with zero 404s when missing from `public/`.
3. Switching from a certification modal whose image errored to another certification modal -> preview error state resets per `slug` so valid images still render.
4. `VITE_CONTACT_ENDPOINT` returns a non-2xx HTTP response or throws a network error -> `ContactForm` displays the error alert and preserves the user's entered field values.
5. `publicAssetExists` receives empty string, missing leading slash, or `'..'` path traversal -> returns `false`.

---

### Task 1: Vite Toolchain, Virtual Public Assets Plugin & Package Cleanup

**Files:**
- Modify: `package.json`
- Modify: `components.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `tsconfig.node.json`
- Create: `eslint.config.js`
- Create: `src/vite-env.d.ts`
- Create: `src/test/setup.ts`
- Delete: `next.config.ts`, `next-env.d.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.eslintrc.json`, `bun.lock`

**Interfaces:**
- Produces: Vite virtual module `virtual:public-assets` exporting `publicAssets: ReadonlySet<string>` and `hasPublicAsset(publicPath: string): boolean`.
- Produces: npm scripts `dev`, `build`, `preview`, `lint`, `typecheck`, `test`.

- [ ] **Step 1: Update `package.json` to pure React + Vite dependencies and scripts**

Remove `next`, `next-themes`, `autoprefixer`, `@tailwindcss/postcss`, `eslint-config-next`, `@google/genai`, `firebase-tools`.
Add devDependencies: `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.
Set scripts:
```json
{
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview",
  "lint": "eslint .",
  "typecheck": "tsc -b --noEmit",
  "test": "vitest run"
}
```
And set `"type": "module"` in `package.json`.

- [ ] **Step 2: Delete obsolete Next.js/Bun config files and run `npm install`**

Run:
```bash
rm -f next.config.ts next-env.d.ts postcss.config.mjs eslint.config.mjs .eslintrc.json bun.lock && npm install
```
Expected: `npm install` exits 0 and creates `node_modules/` and `package-lock.json`.

- [ ] **Step 3: Create `vite.config.ts` with React, Tailwind v4, `@` alias, and `virtual:public-assets` plugin**

`vite.config.ts` exports `publicAssetsPlugin()`, registers `react()`, `tailwindcss()`, and `publicAssetsPlugin()`, and resolves `'@': path.resolve(__dirname, './src')`:
- `publicAssetsPlugin()` recursively scans `path.resolve(__dirname, 'public')` into normalized `/` paths (e.g. `'/assets/aistudio/...'`).
- Serves virtual module ID `'virtual:public-assets'` exporting `publicAssets` (`Set<string>`) and `hasPublicAsset(publicPath: string): boolean`.
- In `configureServer(server)`, invalidates the virtual module when files under `public/` are added or unlinked.

- [ ] **Step 4: Create `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vitest.config.ts`, `eslint.config.js`, `src/vite-env.d.ts`, `src/test/setup.ts`, and update `components.json`**

- `tsconfig.json`: project references to `./tsconfig.app.json` and `./tsconfig.node.json`, plus `"compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./src/*"] } }`.
- `tsconfig.app.json`: `"target": "ES2022"`, `"lib": ["ES2022", "DOM", "DOM.Iterable"]`, `"jsx": "react-jsx"`, `"strict": true`, `"noEmit": true`, `"moduleResolution": "bundler"`, `"paths": { "@/*": ["./src/*"] }`, `"types": ["vite/client", "vitest/globals"]`, `"include": ["src"]`.
- `tsconfig.node.json`: covers `vite.config.ts` and `vitest.config.ts` with `"types": ["node"]`.
- `vitest.config.ts`: uses `publicAssetsPlugin()` from `./vite.config`, sets `test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], globals: true }`, and resolves `@` alias to `./src`.
- `src/vite-env.d.ts`: declares `/// <reference types="vite/client" />`, `ImportMetaEnv` (`readonly VITE_SITE_URL?: string`, `readonly VITE_CONTACT_ENDPOINT?: string`), and `declare module 'virtual:public-assets'`.
- `src/test/setup.ts`: imports `@testing-library/jest-dom/vitest`.
- `eslint.config.js`: flat config ignoring `dist`, applying `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` to `**/*.{ts,tsx}`.
- `components.json`: `"rsc": false`, `"tailwind": { ..., "css": "src/styles/globals.css" }`.

- [ ] **Step 5: Verify toolchain & virtual module with a smoke test**

Run: `npx tsc -b --noEmit`
Expected: Exits 0 (no errors in `vite.config.ts` / `vitest.config.ts` / `src/vite-env.d.ts`).

---

### Task 2: Migrate `content/`, `hooks/`, `lib/`, `styles/` & Implement Client Contact/Asset Modules

**Files:**
- Create (migrated): `src/content/{about,certifications,education,experience,site,skills}.ts`
- Create (migrated): `src/hooks/use-mobile.ts`
- Create (migrated): `src/lib/{utils,contact-schema,seo}.ts`
- Create: `src/lib/assets.ts`
- Create: `src/lib/contact.ts`
- Create: `src/styles/globals.css`
- Modify: `.env.example`
- Test: `src/lib/__tests__/assets.test.ts`
- Test: `src/lib/__tests__/contact.test.ts`
- Test: `src/lib/__tests__/seo.test.ts`

**Interfaces:**
- Consumes: `virtual:public-assets` (`hasPublicAsset`), `contactFormSchema` (`src/lib/contact-schema.ts`).
- Produces:
  - `publicAssetExists(publicPath: string | undefined): boolean` in `src/lib/assets.ts`
  - `submitContactForm(rawValues: ContactFormValues): Promise<ContactActionResult>` in `src/lib/contact.ts`
  - `getSiteUrl(): string`, `hasConfiguredProductionUrl(): boolean`, `buildPersonJsonLd(): Record<string, unknown>` in `src/lib/seo.ts`

- [ ] **Step 1: Copy `content/`, `hooks/`, `lib/utils.ts`, `lib/contact-schema.ts`, and `app/globals.css` into `src/`**

Update:
- `src/content/site.ts`: set `seo.siteUrl: import.meta.env.VITE_SITE_URL ?? ''`, `footer.builtWithLabel: 'Built with React'`, and update comments to reference `VITE_SITE_URL` / Vite.
- `src/styles/globals.css`: update `--font-sans`, `--font-display`, `--font-mono` to `'Inter'`, `'Plus Jakarta Sans'`, `'JetBrains Mono'` fallbacks without `--font-inter` / `--font-display-sans` / `--font-jetbrains-mono` Next variables.
- `.env.example`: document `VITE_SITE_URL=""` and `VITE_CONTACT_ENDPOINT=""` (removing `NEXT_PUBLIC_SITE_URL` and AI Studio template keys).

- [ ] **Step 2: Write failing tests for `publicAssetExists`, `submitContactForm`, and `buildPersonJsonLd`**

Create `src/lib/__tests__/assets.test.ts`:
- `returns false for undefined, empty string, relative paths without leading slash, and '..' traversal`
- `returns true when virtual:public-assets contains the normalized path and false when missing`

Create `src/lib/__tests__/contact.test.ts`:
- `returns fieldErrors and ok:false on invalid name/email/message without hitting fetch`
- `returns ok:true in default stub mode when VITE_CONTACT_ENDPOINT is unset`
- `POSTs JSON to VITE_CONTACT_ENDPOINT and returns ok:true on 200`
- `returns ok:false with error message when VITE_CONTACT_ENDPOINT returns 500 or fetch rejects`

Create `src/lib/__tests__/seo.test.ts`:
- `buildPersonJsonLd includes formalName, alternateName, jobTitle, worksFor, alumniOf, and omits url when VITE_SITE_URL is unset`

- [ ] **Step 3: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__`
Expected: FAIL because `src/lib/assets.ts`, `src/lib/contact.ts`, and updated `src/lib/seo.ts` do not exist yet.

- [ ] **Step 4: Implement `src/lib/assets.ts`, `src/lib/contact.ts`, and update `src/lib/seo.ts`**

- `src/lib/assets.ts`: validates `publicPath?.startsWith('/')`, rejects `'..'`, delegates to `hasPublicAsset(normalized)`.
- `src/lib/contact.ts`: validates with `contactFormSchema.safeParse(rawValues)`; if `import.meta.env.VITE_CONTACT_ENDPOINT?.trim()` is set, `fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(parsed.data) })`; otherwise awaits 250ms and returns `{ ok: true }`.
- `src/lib/seo.ts`: removes `import type { Metadata } from 'next'` and `buildSiteMetadata()`, keeps `getSiteUrl()`, `hasConfiguredProductionUrl()`, and `buildPersonJsonLd()`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__`
Expected: PASS (all assertions green).

---

### Task 3: Migrate UI Primitives, Graphics, Layout & Custom `ThemeProvider`

**Files:**
- Create (migrated): `src/components/ui/{button,dialog,FadeIn,input,label,textarea}.tsx`
- Create (migrated): `src/components/graphics/TopologyGraphic.tsx`
- Create (migrated): `src/components/layout/{Footer,Navbar,SectionHeading,ThemeToggle}.tsx`
- Create: `src/components/providers/ThemeProvider.tsx`
- Test: `src/components/providers/__tests__/ThemeProvider.test.tsx`

**Interfaces:**
- Produces: `ThemeProvider({ children }: { children: React.ReactNode })` and `useTheme(): { theme: 'dark' | 'light'; resolvedTheme: 'dark' | 'light'; setTheme: (theme: 'dark' | 'light') => void; toggleTheme: () => void }` in `src/components/providers/ThemeProvider.tsx`.

- [ ] **Step 1: Write failing tests for `ThemeProvider` and `ThemeToggle`**

Create `src/components/providers/__tests__/ThemeProvider.test.tsx`:
- `defaults to dark theme and adds .dark class to document.documentElement when localStorage is empty`
- `reads saved 'light' theme from localStorage and omits .dark class`
- `falls back to dark theme when localStorage contains invalid value like 'system' or throws`
- `ThemeToggle switches between dark and light, updates documentElement.classList and localStorage, and updates aria-label`

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/providers/__tests__/ThemeProvider.test.tsx`
Expected: FAIL because `src/components/providers/ThemeProvider.tsx` and `src/components/layout/ThemeToggle.tsx` do not exist yet.

- [ ] **Step 3: Implement `ThemeProvider.tsx`, migrate `ui/`, `graphics/`, and `layout/` into `src/components/`**

- Copy `components/ui/*`, `components/graphics/*`, `components/layout/{Footer,Navbar,SectionHeading}.tsx` to `src/components/...` and remove `'use client';` directives.
- Write `src/components/providers/ThemeProvider.tsx`: safe `localStorage` read/write (`try/catch`), initializes `'dark' | 'light'` (default `'dark'`), updates `document.documentElement.classList.toggle('dark', theme === 'dark')` and `document.documentElement.style.colorScheme = theme`, wraps children in `<MotionConfig reducedMotion="user">`.
- Update `src/components/layout/ThemeToggle.tsx` to use `useTheme()` from `@/components/providers/ThemeProvider` (no `next-themes`, no `useSyncExternalStore` SSR hydration shim needed).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/providers/__tests__/ThemeProvider.test.tsx`
Expected: PASS.

---

### Task 4: Migrate Section Components (`Hero`, `About`, `Experience`, `Skills`, `Certifications`, `Education`, `Contact`)

**Files:**
- Create (migrated): `src/components/sections/{About,Certifications,CertificationsExplorer,Contact,ContactForm,Education,Experience,Hero,Skills}.tsx`
- Test: `src/components/sections/__tests__/Hero.test.tsx`
- Test: `src/components/sections/__tests__/CertificationsExplorer.test.tsx`
- Test: `src/components/sections/__tests__/ContactForm.test.tsx`

**Interfaces:**
- Consumes: `publicAssetExists` (`src/lib/assets.ts`), `submitContactForm` (`src/lib/contact.ts`).
- Produces: Pure React section components with zero `next/image` or `'use client'` imports.

- [ ] **Step 1: Write failing tests for `Hero`, `CertificationsExplorer`, and `ContactForm`**

Create `src/components/sections/__tests__/Hero.test.tsx`:
- `renders 'AP' initials fallback when hasProfilePhoto is false`
- `renders <img> when hasProfilePhoto is true and falls back to 'AP' initials if img fires onError`
- `renders Resume link only when hasResumeFile is true and links.resumeUrl is non-empty`

Create `src/components/sections/__tests__/CertificationsExplorer.test.tsx`:
- `filters certifications by category tab and opens detail modal on click`
- `omits preview image when previewImagePath is undefined`
- `resets preview image error state when switching from an errored modal entry to another entry with a valid previewImagePath`

Create `src/components/sections/__tests__/ContactForm.test.tsx`:
- `displays validation error on invalid blur/submit`
- `submits valid form via submitContactForm, displays success state, and resets via button`
- `displays server/network error alert and preserves entered field values when submitContactForm returns ok:false`

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/sections/__tests__`
Expected: FAIL because `src/components/sections/*` do not exist yet.

- [ ] **Step 3: Migrate and update section components into `src/components/sections/`**

- Copy `About.tsx`, `Experience.tsx`, `Skills.tsx`, `Education.tsx`, `Contact.tsx` to `src/components/sections/` (no `'use client'`).
- Update `src/components/sections/Hero.tsx`: remove `next/image`, render `<img>` when `hasProfilePhoto && links.profilePhoto && !photoFailed` with `onError={() => setPhotoFailed(true)}`, falling back to the `AP` initials box.
- Update `src/components/sections/Certifications.tsx`: import `publicAssetExists` from `@/lib/assets`.
- Update `src/components/sections/CertificationsExplorer.tsx`: remove `'use client'` and `next/image`; render `<CertificationPreviewImage key={selectedEntry.slug} src={selectedEntry.previewImagePath} alt={...} />` using standard `<img>` with `onError` state reset per `key={selectedEntry.slug}`.
- Update `src/components/sections/ContactForm.tsx`: remove `'use client'`, import `submitContactForm` from `@/lib/contact`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/sections/__tests__`
Expected: PASS.

---

### Task 5: Root App Shell, Static SEO, Cleanup & Full Verification

**Files:**
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `public/robots.txt`
- Delete: `app/`, root `components/`, root `content/`, root `hooks/`, root `lib/`

**Interfaces:**
- Consumes: `ThemeProvider`, `Navbar`, `Footer`, all 7 section components, `siteConfig`, `publicAssetExists`, `buildPersonJsonLd`.

- [ ] **Step 1: Create `index.html`, `src/main.tsx`, `src/App.tsx`, and `public/robots.txt`**

- `index.html`:
  - `<html lang="en" dir="ltr" class="dark">`
  - `<meta>` tags: charset, viewport, `theme-color` (dark/light), `description`, `author`, `robots`, OpenGraph (`og:type`, `og:locale`, `og:site_name`, `og:title`, `og:description`), and Twitter (`twitter:card="summary"`, `twitter:title`, `twitter:description`) sourced from `siteConfig`.
  - Pre-paint theme script in `<head>`: reads `localStorage.getItem('theme')`; if `'light'`, removes `.dark` and sets `colorScheme = 'light'`, otherwise ensures `.dark` and `colorScheme = 'dark'`, wrapped in `try/catch`.
  - Google Fonts `<link>` for `Inter` (400,500,600,700), `Plus Jakarta Sans` (500,600,700), `JetBrains Mono` (400,500) with `preconnect`.
  - `<div id="root"></div>` and `<script type="module" src="/src/main.tsx"></script>`.
- `src/main.tsx`: wraps `<App />` in `<StrictMode>`, imports `./styles/globals.css`.
- `src/App.tsx`: renders `<ThemeProvider>`, `<script type="application/ld+json">` with `buildPersonJsonLd()`, skip-to-content link, `#top` wrapper with `.bg-topology-grid`, `<Navbar ... />`, `<main id="main-content">` with `<Hero />`, `<About />`, `<Experience />`, `<Skills />`, `<Certifications />`, `<Education />`, `<Contact />`, and `<Footer ... />`.
- `public/robots.txt`: `User-agent: *\nAllow: /`.

- [ ] **Step 2: Remove legacy Next.js `app/` and duplicated root source directories**

Run:
```bash
rm -rf app components content hooks lib
```
Verify no references to `next`, `next-themes`, `use client`, `use server`, or `NEXT_PUBLIC_` remain:
```bash
rg -n "next/|next-themes|use client|use server|NEXT_PUBLIC_" src index.html package.json || true
```
Expected: empty output.

- [ ] **Step 3: Run full automated checks (`test`, `typecheck`, `lint`, `build`)**

Run:
```bash
npm test && npm run typecheck && npm run lint && npm run build
```
Expected: All 4 commands exit 0 and `dist/` is generated cleanly.

- [ ] **Step 4: Live browser verification**

Start `npm run preview -- --port 4173` and verify via browser subagent:
- Page renders dark mode by default with zero console/network errors (no 404s).
- `AP` initials avatar renders cleanly in Hero.
- Theme toggle switches to light and back to dark.
- Certifications filter tabs work and opening a modal displays details cleanly.
- Contact form validates empty/invalid fields and completes submission to the success state.
