# Awwwards-Inspired 3D Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign every section outside the Hero (`Navbar`, `About`, `Experience`, `Skills`, `Certifications`, `Education`, `Contact`, `Footer`, and global scroll/atmosphere shell) into an Awwwards-caliber "Spatial NOC Command" experience with interactive Three.js 3D scenes and hardware-accelerated 3D perspective UI.

**Architecture:** Preserve `Hero.tsx` and `HeroTopologyMesh.tsx` untouched so initial above-the-fold paint stays instant, then lazy-load up to three theme-aware Three.js WebGL scenes (`NetworkCore3D`, `SkillsConstellation3D`, `ContactSignal3D`) via a shared `Scene3DCanvas` wrapper with `IntersectionObserver` pausing, `prefers-reduced-motion` / WebGL capability fallbacks, and React `ErrorBoundary` isolation. Downstream sections combine asymmetric Bento layouts, a scroll-linked packet-trace timeline, holographic `TiltCard3D` modules, and an oversized editorial footer with full EN/FA (RTL) and Light/Dark parity.

**Tech Stack:** React 19, TypeScript 5.9, Vite 8, Tailwind CSS v4, `motion/react` v12, `three` + `@types/three`, Radix UI Dialog, Lucide React, React Hook Form + Zod, Vitest + Testing Library (`jsdom`).

**Spec:** `docs/superpowers/specs/2026-12-11-awwwards-3d-redesign-design.md`

## Global Constraints

- **Hero Boundary:** Do NOT modify `src/components/sections/Hero.tsx`, `src/components/graphics/HeroTopologyMesh.tsx`, or `public/images/hero-portrait-*.webp`.
- **Content Source of Truth:** All copy, roles, dates, skills, certifications, education, and contact links must come strictly from `src/content/{site,about,experience,skills,certifications,education}.ts` — never invent metrics or fake data.
- **Bilingual & RTL:** Support `en` (`ltr`) and `fa` (`rtl` with `Vazirmatn`, `letter-spacing: 0 !important`, Jalali certification dates, localized numerals).
- **Theme Parity:** All 3D palettes, cards, borders, and typography must remain high-contrast in both `.dark` (`#060b14`) and `:root` light mode (`#f8fafc`).
- **WebGL Budget & Fallbacks:** Maximum 3 WebGL scenes (`About`, `Skills`, `Contact`), each lazy-loaded via `React.lazy`, paused when offscreen via `IntersectionObserver`, and cleanly falling back to a static architectural placeholder when WebGL is unavailable (`jsdom` included) or `prefers-reduced-motion` is enabled.
- **Standalone Test Safety:** Sections (`About`, `Experience`, `Skills`, `CertificationsExplorer`, `Education`, `Contact`, `ContactForm`) must render without throwing when mounted outside `ThemeProvider` or `LanguageProvider`.

## Review Focus

1. **Standalone Section Rendering Without `ThemeProvider`:** Existing tests (`Experience.test.tsx`, `LanguageProvider.test.tsx`, `Contact.test.tsx`) render sections without wrapping in `<ThemeProvider>`. Any component reading theme must use `useOptionalTheme()` returning `'dark'` by default rather than throwing.
2. **`jsdom` WebGL & `ResizeObserver` / `matchMedia` Absence:** `jsdom` lacks WebGL contexts, `ResizeObserver`, and sometimes `matchMedia`. `Scene3DCanvas` and `TiltCard3D` must guard `window.matchMedia`, `ResizeObserver`, and `canvas.getContext('webgl')` in `try/catch` so tests never crash.
3. **WebGL Context Loss / Multiple Scroll Cycles:** Rapidly scrolling sections in and out of view or switching theme/language must pause and resume the `requestAnimationFrame` loop via `IntersectionObserver`, update palette colors without recreating the `WebGLRenderer`, and dispose geometries/materials/renderer on unmount.
4. **RTL Layout & Logical Properties:** Animations (`ScrollProgressTrace` `transformOrigin`, timeline markers, card specular directions, modal/drawer alignment) must use logical CSS (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) and respect `isRtl` so Persian RTL mode never clips or shifts horizontally.
5. **Existing Certification & Contact Contracts:** `CertificationsExplorer` must keep `onError` preview image reset across modal switches and omit `credentialId` rows when `undefined`; `ContactForm` must remain usable standalone (`<ContactForm labels={...} />`) without requiring `onActivityChange`.

---

### Task 1: Baseline Test Alignment, Three.js Dependency, and `useOptionalTheme`

**Files:**
- Modify: `package.json`
- Modify: `src/components/providers/ThemeProvider.tsx:85-92`
- Modify: `src/components/providers/__tests__/LanguageProvider.test.tsx:94-101`
- Test: `src/components/providers/__tests__/ThemeProvider.test.tsx`

**Interfaces:**
- Produces: `useOptionalTheme(): ThemeContextValue` in `src/components/providers/ThemeProvider.tsx` (returns context value inside `ThemeProvider`, or a safe default `{ theme: 'dark', resolvedTheme: 'dark', setTheme: noop, toggleTheme: noop }` outside it).

- [ ] **Step 1: Write failing test for `useOptionalTheme` outside `ThemeProvider` and align `LanguageProvider.test.tsx`**

In `src/components/providers/__tests__/ThemeProvider.test.tsx`, add a test verifying `useOptionalTheme()` returns `'dark'` without throwing when rendered outside `<ThemeProvider>`.
In `src/components/providers/__tests__/LanguageProvider.test.tsx`, update line 98 from `expect(screen.getByText('امیر')).toBeInTheDocument();` to `expect(screen.getByText('امیرمحمد')).toBeInTheDocument();` (matching `siteConfigFa.identity.name` in `src/content/site.ts`).

- [ ] **Step 2: Run tests to verify `useOptionalTheme` fails (not exported yet)**

Run: `npx vitest run src/components/providers/__tests__/ThemeProvider.test.tsx src/components/providers/__tests__/LanguageProvider.test.tsx`
Expected: FAIL (`useOptionalTheme` is not exported from `ThemeProvider`).

- [ ] **Step 3: Install `three` and `@types/three` and implement `useOptionalTheme`**

Run: `npm install three @types/three`
In `src/components/providers/ThemeProvider.tsx`, define `DEFAULT_THEME_CONTEXT: ThemeContextValue` (`theme: 'dark'`, `resolvedTheme: 'dark'`, `setTheme: () => {}`, `toggleTheme: () => {}`) and export `useOptionalTheme(): ThemeContextValue` returning `React.useContext(ThemeContext) ?? DEFAULT_THEME_CONTEXT`. Keep `useTheme()` throwing when outside `ThemeProvider` so existing `ThemeProvider.test.tsx` error assertion still passes.

- [ ] **Step 4: Run full test suite and typecheck**

Run: `npm test && npm run typecheck`
Expected: All 10 test files pass (0 failed) and `tsc -b --noEmit` exits 0.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/components/providers/ThemeProvider.tsx src/components/providers/__tests__/ThemeProvider.test.tsx src/components/providers/__tests__/LanguageProvider.test.tsx
git commit -m "chore: install three, add useOptionalTheme, align fa name test"
```

---

### Task 2: Shared WebGL Guard, `Scene3DCanvas`, and `TiltCard3D`

**Files:**
- Create: `src/lib/webgl.ts`
- Create: `src/components/three/Scene3DCanvas.tsx`
- Create: `src/components/ui/TiltCard3D.tsx`
- Test: `src/lib/__tests__/webgl.test.ts`
- Test: `src/components/three/__tests__/Scene3DCanvas.test.tsx`
- Test: `src/components/ui/__tests__/TiltCard3D.test.tsx`

**Interfaces:**
- Produces in `src/lib/webgl.ts`:
  - `export interface ScenePalette { primary: string; secondary: string; surface: string; grid: string; text: string; isDark: boolean }`
  - `export function isWebGLAvailable(): boolean`
  - `export function getScenePalette(theme: Theme): ScenePalette`
- Produces in `src/components/three/Scene3DCanvas.tsx`:
  - `export interface Scene3DHandle { setPalette?: (palette: ScenePalette) => void; setActive?: (active: boolean) => void; dispose: () => void }`
  - `export type SceneMountFn = (container: HTMLElement, initialPalette: ScenePalette) => Scene3DHandle`
  - `export function Scene3DCanvas({ ariaLabel, className, mountScene, fallback }: { ariaLabel: string; className?: string; mountScene: SceneMountFn; fallback: React.ReactNode }): JSX.Element`
- Produces in `src/components/ui/TiltCard3D.tsx`:
  - `export function TiltCard3D({ children, className, maxTiltDeg = 6, glowAccent = 'primary', as = 'div' }: TiltCard3DProps): JSX.Element`

- [ ] **Step 1: Write failing tests for `webgl.ts`, `Scene3DCanvas`, and `TiltCard3D`**

- In `src/lib/__tests__/webgl.test.ts`:
  - `getScenePalette('dark')` returns `{ primary: '#22d3ee', secondary: '#818cf8', isDark: true, ... }`.
  - `getScenePalette('light')` returns `{ primary: '#0e7490', secondary: '#4f46e5', isDark: false, ... }`.
  - `isWebGLAvailable()` returns `false` cleanly in `jsdom` without throwing.
- In `src/components/three/__tests__/Scene3DCanvas.test.tsx`:
  - Renders `fallback` when `isWebGLAvailable()` is `false` (default in `jsdom`) and does not invoke `mountScene`.
  - When `isWebGLAvailable` is mocked `true` and `mountScene` throws, the internal `ErrorBoundary` catches it and renders `fallback` cleanly.
  - When `useReducedMotion` is `true`, renders `fallback` even if WebGL is mocked `true`.
- In `src/components/ui/__tests__/TiltCard3D.test.tsx`:
  - Renders children, applies `className`, and handles `onMouseMove` / `onMouseLeave` safely in `jsdom` (where `window.matchMedia` may be undefined).

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run src/lib/__tests__/webgl.test.ts src/components/three/__tests__/Scene3DCanvas.test.tsx src/components/ui/__tests__/TiltCard3D.test.tsx`
Expected: FAIL (modules do not exist).

- [ ] **Step 3: Implement `src/lib/webgl.ts`, `src/components/three/Scene3DCanvas.tsx`, and `src/components/ui/TiltCard3D.tsx`**

- `src/lib/webgl.ts`: Wrap `document.createElement('canvas').getContext('webgl2') || canvas.getContext('webgl')` in `try/catch`, returning `false` on failure or SSR. Export `getScenePalette(theme)` with dark/light hex colors aligned to `globals.css`.
- `src/components/three/Scene3DCanvas.tsx`:
  - Read `theme` via `useOptionalTheme()` and `prefersReducedMotion` via `useReducedMotion()`.
  - Track element visibility via `IntersectionObserver` (`rootMargin: '200px'`, fallback to `true` if `IntersectionObserver` is missing) and notify `handle.setActive?.(isIntersecting)` without unmounting/recreating the renderer.
  - Propagate theme updates to `handle.setPalette?.(getScenePalette(theme))`.
  - Wrap the mounted canvas container in an internal class-based `CanvasErrorBoundary` that falls back to `fallback` on any runtime/WebGL error.
  - Call `handle.dispose()` in `useEffect` cleanup.
- `src/components/ui/TiltCard3D.tsx`:
  - Guard `window.matchMedia?.('(pointer: fine)')` and `useReducedMotion()`.
  - Use `useMotionValue` + `useSpring` for `rotateX`, `rotateY`, and radial sheen position (`useMotionTemplate`) so hover tilt runs on GPU compositor properties.

- [ ] **Step 4: Run tests and typecheck**

Run: `npx vitest run src/lib/__tests__/webgl.test.ts src/components/three/__tests__/Scene3DCanvas.test.tsx src/components/ui/__tests__/TiltCard3D.test.tsx && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/lib/webgl.ts src/components/three/Scene3DCanvas.tsx src/components/ui/TiltCard3D.tsx src/lib/__tests__/webgl.test.ts src/components/three/__tests__/Scene3DCanvas.test.tsx src/components/ui/__tests__/TiltCard3D.test.tsx
git commit -m "feat: add WebGL guard, Scene3DCanvas lifecycle wrapper, and TiltCard3D"
```

---

### Task 3: Global Awwwards Shell, `ScrollProgressTrace`, `SectionHeading`, `Navbar`, and Oversized `Footer`

**Files:**
- Modify: `src/styles/globals.css`
- Create: `src/components/layout/ScrollProgressTrace.tsx`
- Modify: `src/components/layout/SectionHeading.tsx`
- Modify: `src/components/layout/Navbar.tsx`
- Modify: `src/components/layout/Footer.tsx`
- Modify: `src/App.tsx`
- Test: `src/components/layout/__tests__/LayoutShell.test.tsx`

**Interfaces:**
- Produces `ScrollProgressTrace({ isRtl }: { isRtl: boolean })` in `src/components/layout/ScrollProgressTrace.tsx`.
- Updates `SectionHeading` props (backward-compatible) adding optional `aside?: React.ReactNode`.
- Preserves all existing exported props of `Navbar` and `Footer`.

- [ ] **Step 1: Write failing tests in `src/components/layout/__tests__/LayoutShell.test.tsx`**

Test:
- `ScrollProgressTrace` renders with `aria-hidden="true"` and switches origin class between `origin-left` (`isRtl={false}`) and `origin-right` (`isRtl={true}`).
- `SectionHeading` renders `index`, `label`, `title`, optional `description`, and optional `aside` slot.
- `Navbar` renders brand initials, all `navItems`, toggles, and `ctaLabel`.
- `Footer` renders `name`, copyright year, `builtWithLabel`, `backToTopLabel` pointing to `#top`, and oversized display signature text.

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run src/components/layout/__tests__/LayoutShell.test.tsx`
Expected: FAIL (`ScrollProgressTrace` does not exist / `SectionHeading` `aside` missing).

- [ ] **Step 3: Implement global CSS utilities, `ScrollProgressTrace`, `SectionHeading`, `Navbar`, `Footer`, and `App.tsx` shell**

- `src/styles/globals.css`: Add subtle SVG film-grain `.bg-noise-grain` overlay class (opacity `0.03`), `.glass-panel` / `.holo-border` utilities compatible with both `:root` light and `.dark` dark modes, and `.perspective-1000`.
- `src/components/layout/ScrollProgressTrace.tsx`: Fixed top `2px` fiber-optic progress bar under the navbar using `useScroll()` + `useSpring(scrollYProgress)` (`scaleX`), respecting `isRtl` (`origin-right` vs `origin-left`) and `useReducedMotion()`.
- `src/components/layout/SectionHeading.tsx`: Upgrade into an Awwwards architectural header with a micro-framed mono index chip (`01 // ABOUT`), animated hairline divider, large editorial display `h2` (`clamp(1.75rem, 3.4vw, 2.75rem)`), and optional right/end-aligned `aside` slot.
- `src/components/layout/Navbar.tsx`: Upgrade visual polish to floating glass header (`backdrop-blur-xl`), 3D-framed isometric monogram badge (`AP`), glowing node dot + `layoutId` pill on active section, preserving all Radix mobile drawer & accessibility attributes.
- `src/components/layout/Footer.tsx`: Transform into an oversized editorial footer featuring large masked display typography for `name`, status dot, copyright, `builtWithLabel`, and magnetic-hover `backToTopLabel` anchor `#top`.
- `src/App.tsx`: Mount `<ScrollProgressTrace isRtl={language === 'fa'} />`, subtle `.bg-noise-grain` fixed overlay, and a sleek `SYS.HANDOFF // 01` atmospheric divider strip immediately below untouched `<Hero />` bridging `#040812` cleanly into `--background`.

- [ ] **Step 4: Run tests and typecheck**

Run: `npx vitest run src/components/layout/__tests__/LayoutShell.test.tsx && npm test && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/styles/globals.css src/components/layout/ScrollProgressTrace.tsx src/components/layout/SectionHeading.tsx src/components/layout/Navbar.tsx src/components/layout/Footer.tsx src/App.tsx src/components/layout/__tests__/LayoutShell.test.tsx
git commit -m "feat: upgrade global Awwwards shell, Navbar, SectionHeading, and oversized Footer"
```

---

### Task 4: `01` About Section & `NetworkCore3D` Interactive WebGL Core

**Files:**
- Create: `src/components/three/NetworkCore3D.tsx`
- Modify: `src/components/sections/About.tsx`
- Test: `src/components/sections/__tests__/About.test.tsx`

**Interfaces:**
- Produces in `src/components/three/NetworkCore3D.tsx`:
  - `export interface NetworkCore3DProps { focusAreas: string[]; activeIndex: number | null; onSelectIndex?: (index: number | null) => void; ariaLabel: string }`
  - Default and named export `NetworkCore3D` (lazy-loadable via `React.lazy`).

- [ ] **Step 1: Write failing tests in `src/components/sections/__tests__/About.test.tsx`**

Test:
- Renders `aboutContent` in English (`Bridging Physical Infrastructure and Practical Support`), all `atAGlance` labels/values, and all 6 `focusAreas`.
- Renders `aboutContentFa` when wrapped in `<LanguageProvider initialLanguage="fa">` (`پیوند زیرساخت فیزیکی و پشتیبانی کاربردی`).
- Hovering/focusing a `focusAreas` chip updates the active telemetry readout in the Bento viewport without throwing (even with WebGL fallback active in `jsdom`).

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run src/components/sections/__tests__/About.test.tsx`
Expected: FAIL (`About.test.tsx` fails on missing interactive telemetry readout / Bento test expectations).

- [ ] **Step 3: Implement `NetworkCore3D.tsx` and redesign `About.tsx`**

- `src/components/three/NetworkCore3D.tsx`:
  - Uses `Scene3DCanvas` with a Three.js scene containing:
    - Outer geodesic wireframe `IcosahedronGeometry` + inner luminous core `OctahedronGeometry`.
    - 6 orbiting satellite nodes placed in a tilted orbital ring with quadratic `Line` fiber-optic links back to the core + animated traveling packet `Points`.
    - Pointer drag-to-rotate and gentle auto-rotation (paused when `isVisible()` is false).
    - Exposes `activeIndex` highlight ref so hovering a focus chip intensifies that node's scale/emissive glow.
  - Stylized 2D SVG topological core fallback inside `Scene3DCanvas` `fallback` prop so `jsdom`, no-WebGL, and reduced-motion users still see a crisp network core graphic.
- `src/components/sections/About.tsx`:
  - Lazy-load `NetworkCore3D` via `React.lazy(() => import('@/components/three/NetworkCore3D'))` inside `<React.Suspense>`.
  - 12-col Asymmetric Spatial Bento: narrative + interactive `focusAreas` buttons/chips (`onMouseEnter`/`onFocus`/`onClick`) in start 7 cols; glassmorphic `NetworkCore3D` viewport with live hovered node badge in end 5 cols; bottom 3-up `TiltCard3D` cards (`01.A`, `01.B`, `01.C`) displaying `atAGlance`.

- [ ] **Step 4: Run tests and typecheck**

Run: `npx vitest run src/components/sections/__tests__/About.test.tsx && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/components/three/NetworkCore3D.tsx src/components/sections/About.tsx src/components/sections/__tests__/About.test.tsx
git commit -m "feat: redesign About section as spatial Bento with interactive NetworkCore3D"
```

---

### Task 5: `02` Experience Section — 3D-Depth Packet-Trace Timeline

**Files:**
- Modify: `src/components/sections/Experience.tsx`
- Modify: `src/components/sections/__tests__/Experience.test.tsx`

**Interfaces:**
- Preserves `export function Experience(): JSX.Element` with zero breaking prop changes.

- [ ] **Step 1: Add failing test assertions in `src/components/sections/__tests__/Experience.test.tsx`**

Add assertions checking that:
- Each experience entry renders its entry index marker (`01`, `02`, `03` or localized index), current status badge (`Current`), and all skills chips (`Virtualization`, `Veeam Backup & Replication`, `Windows Server`).
- Existing 3 tests (`ACO Battery`, `sarvpos.com`, `Dics Group`) remain untouched and green.

- [ ] **Step 2: Run test to verify new assertions fail**

Run: `npx vitest run src/components/sections/__tests__/Experience.test.tsx`
Expected: FAIL on missing entry index / updated timeline markup assertions.

- [ ] **Step 3: Redesign `src/components/sections/Experience.tsx`**

- Attach `useScroll({ target: timelineRef, offset: ['start 75%', 'end 65%'] })` + `useSpring` to drive a glowing vertical packet-trace beam and traveling light node along the timeline rail (respecting `useReducedMotion()` and logical `start-` positioning for RTL).
- Render each work-history card inside `TiltCard3D` (`as="article"`) with:
  - Animated sonar ping ring for `entry.isCurrent`.
  - Architectural entry index tag (`01`..`03`, localized for `fa`), role `h3`, company & metadata row, tabular period/duration badge, `description`, `highlights` list, and elevated skill chips.

- [ ] **Step 4: Run Experience and LanguageProvider tests**

Run: `npx vitest run src/components/sections/__tests__/Experience.test.tsx src/components/providers/__tests__/LanguageProvider.test.tsx && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/Experience.tsx src/components/sections/__tests__/Experience.test.tsx
git commit -m "feat: redesign Experience as scroll-driven 3D packet-trace timeline"
```

---

### Task 6: `03` Skills Section & `SkillsConstellation3D` WebGL Scene

**Files:**
- Create: `src/components/three/SkillsConstellation3D.tsx`
- Modify: `src/components/sections/Skills.tsx`
- Test: `src/components/sections/__tests__/Skills.test.tsx`

**Interfaces:**
- Produces in `src/components/three/SkillsConstellation3D.tsx`:
  - `export interface SkillsClusterInput { id: string; title: string; skillCount: number }`
  - `export interface SkillsConstellation3DProps { clusters: SkillsClusterInput[]; activeClusterId: string | null; onSelectCluster: (id: string | null) => void; ariaLabel: string }`
  - Default and named export `SkillsConstellation3D`.

- [ ] **Step 1: Write failing tests in `src/components/sections/__tests__/Skills.test.tsx`**

Test:
- Renders all 3 groups (`Infrastructure & Systems`, `Networking & Support`, `Professional`) and verified skills (`Windows Server`, `MikroTik RouterOS`, `Problem Solving`).
- Renders interactive cluster selector buttons (`All` + 3 group names) where clicking a cluster button sets `aria-pressed="true"` on that cluster and highlights its card in the matrix.
- Renders cleanly in Persian (`fa`) RTL mode.

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run src/components/sections/__tests__/Skills.test.tsx`
Expected: FAIL (`Skills.test.tsx` cannot find cluster selector buttons).

- [ ] **Step 3: Implement `SkillsConstellation3D.tsx` and redesign `Skills.tsx`**

- `src/components/three/SkillsConstellation3D.tsx`:
  - Lazy Three.js scene via `Scene3DCanvas` rendering 3 distinct 3D hubs in triangular constellation (`BoxGeometry` stacked rack prism for Infrastructure, `OctahedronGeometry` routing core for Networking, `DodecahedronGeometry` node for Professional), each surrounded by `skillCount` orbiting micro-nodes and connected by glowing spline/line bridges.
  - Supports raycast click/hover on the 3 hubs (`onSelectCluster`) and smooth camera/cluster focus interpolation when `activeClusterId` changes.
  - Provides a clean architectural constellation SVG fallback when WebGL is unavailable or reduced motion is active.
- `src/components/sections/Skills.tsx`:
  - Lazy-load `SkillsConstellation3D` in a sleek upper HUD viewport with bilingual cluster selector tabs (`All` / `همه` + 3 groups) synced bidirectionally with the 3D scene and the 3-up `TiltCard3D` skill matrix cards below (all skills always visible in DOM for accessibility, with non-selected cards subtly dimmed when a specific cluster is focused).

- [ ] **Step 4: Run tests and typecheck**

Run: `npx vitest run src/components/sections/__tests__/Skills.test.tsx && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/components/three/SkillsConstellation3D.tsx src/components/sections/Skills.tsx src/components/sections/__tests__/Skills.test.tsx
git commit -m "feat: redesign Skills with interactive Three.js SkillsConstellation3D"
```

---

### Task 7: `04` Certifications Holographic Vault & `05` Education Architectural Chambers

**Files:**
- Modify: `src/components/sections/Certifications.tsx`
- Modify: `src/components/sections/CertificationsExplorer.tsx`
- Modify: `src/components/sections/Education.tsx`
- Test: `src/components/sections/__tests__/Education.test.tsx`

**Interfaces:**
- Preserves `CertificationsExplorerProps`, `HydratedCertificationEntry`, `Certifications`, and `Education` signatures.

- [ ] **Step 1: Write failing tests in `src/components/sections/__tests__/Education.test.tsx` and check `CertificationsExplorer.test.tsx`**

In `src/components/sections/__tests__/Education.test.tsx`:
- Renders both degrees (`Master's Degree, Information Technology` and `Bachelor's Degree, Computer Engineering`), institutions, periods, and `In progress` / `Completed` status indicators in EN and FA (`کارشناسی ارشد، فناوری اطلاعات`, `در حال تحصیل`).

- [ ] **Step 2: Run Education & Certifications tests**

Run: `npx vitest run src/components/sections/__tests__/Education.test.tsx src/components/sections/__tests__/CertificationsExplorer.test.tsx`
Expected: `Education.test.tsx` passes or identifies new structural elements after redesign; ensure test pins exact verified strings and `aria` semantics.

- [ ] **Step 3: Redesign `Certifications.tsx`, `CertificationsExplorer.tsx`, and `Education.tsx`**

- `Certifications.tsx`: Upgrade summary counter dock into a `TiltCard3D` telemetry readout integrated with `SectionHeading`'s `aside` or header row.
- `CertificationsExplorer.tsx`:
  - Replace flat filter buttons with an animated `motion` `layoutId="cert-filter-pill"` capsule bar (preserving `role="button"` accessible names so existing regex tests like `/Security/i` pass).
  - Upgrade every credential card to `TiltCard3D` with subtle holographic specular gradient (`primary` -> `secondary` shimmer for official credentials; muted slate/emerald accent for `isFreeCourseCompletion: true`).
  - Upgrade the Radix `DialogContent` inspection modal with glassmorphic header bar, crisp metadata grid, preview image container (preserving `onError` reset keyed by `selected.slug`), copy credential ID button, and external verify button.
- `Education.tsx`:
  - Upgrade the 2 university entries into `TiltCard3D` architectural chambers with subtle inline isometric SVG wireframe watermarks, glowing live status dot for `inProgress: true`, and elevated institution footer.

- [ ] **Step 4: Run Certifications, Education, and LanguageProvider tests**

Run: `npx vitest run src/components/sections/__tests__/CertificationsExplorer.test.tsx src/components/sections/__tests__/Education.test.tsx src/components/providers/__tests__/LanguageProvider.test.tsx && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/Certifications.tsx src/components/sections/CertificationsExplorer.tsx src/components/sections/Education.tsx src/components/sections/__tests__/Education.test.tsx
git commit -m "feat: redesign Certifications holographic vault and Education chambers"
```

---

### Task 8: `06` Contact Section, `ContactForm` Comms Terminal & `ContactSignal3D`

**Files:**
- Create: `src/components/three/ContactSignal3D.tsx`
- Modify: `src/components/sections/ContactForm.tsx`
- Modify: `src/components/sections/Contact.tsx`
- Modify: `src/components/sections/__tests__/Contact.test.tsx`
- Modify: `src/components/sections/__tests__/ContactForm.test.tsx`

**Interfaces:**
- Produces in `src/components/three/ContactSignal3D.tsx`:
  - `export type SignalActivityState = 'idle' | 'typing' | 'submitting' | 'success'`
  - `export interface ContactSignal3DProps { activityState: SignalActivityState; ariaLabel: string }`
- Updates `ContactFormProps` in `src/components/sections/ContactForm.tsx`:
  - `interface ContactFormProps { labels: SiteConfig['contact']['form']; onActivityChange?: (state: SignalActivityState) => void }` (optional so standalone renders need no change).

- [ ] **Step 1: Add failing test assertions in `Contact.test.tsx` and `ContactForm.test.tsx`**

- In `ContactForm.test.tsx`: Add test verifying `onActivityChange` callback transitions (`'typing'` on input change/focus, `'submitting'` / `'success'` on valid submit) while standalone `<ContactForm labels={...} />` without `onActivityChange` continues to work identically.
- In `Contact.test.tsx`: Verify the terminal/beacon region renders alongside all 6 direct channels (`mailto:`, `tel:`, `t.me`, `wa.me`, LinkedIn, GitHub) in EN and FA.

- [ ] **Step 2: Run tests to verify new assertions fail**

Run: `npx vitest run src/components/sections/__tests__/Contact.test.tsx src/components/sections/__tests__/ContactForm.test.tsx`
Expected: FAIL (`onActivityChange` prop not handled yet).

- [ ] **Step 3: Implement `ContactSignal3D.tsx`, upgrade `ContactForm.tsx`, and redesign `Contact.tsx`**

- `src/components/three/ContactSignal3D.tsx`:
  - Lazy Three.js scene via `Scene3DCanvas`: an undulating 3D particle/wireframe frequency surface + concentric signal beacon rings whose wave amplitude and pulse speed smoothly react to `activityState` (`idle` -> gentle wave, `typing` -> energetic ripple, `submitting` -> rapid scan pulse, `success` -> bright bloom expansion).
  - Clean SVG frequency wave fallback when WebGL is unavailable or reduced motion is enabled.
- `src/components/sections/ContactForm.tsx`:
  - Style as a modern NOC comms terminal (`SYS.TRANSMIT // DIRECT MESSAGE`) with subtle top status bar, crisp focus glow rings, accessible error alerts, and optional `onActivityChange` emission on input focus/change (`'typing'`), submission (`'submitting'`), and result (`'success'` / `'idle'`).
- `src/components/sections/Contact.tsx`:
  - Wire `signalState` between `ContactForm` and lazy-loaded `ContactSignal3D` in the start column above the factual role/location `TiltCard3D` and magnetic-hover direct channel cards.

- [ ] **Step 4: Run Contact tests and typecheck**

Run: `npx vitest run src/components/sections/__tests__/Contact.test.tsx src/components/sections/__tests__/ContactForm.test.tsx && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/components/three/ContactSignal3D.tsx src/components/sections/ContactForm.tsx src/components/sections/Contact.tsx src/components/sections/__tests__/Contact.test.tsx src/components/sections/__tests__/ContactForm.test.tsx
git commit -m "feat: redesign Contact comms terminal with reactive ContactSignal3D"
```

---

### Task 9: Full Verification, Production Build Check, and Visual Browser Audit

**Files:**
- Verify: entire workspace (`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and live browser check on `vite preview`)

- [ ] **Step 1: Run full test suite, typecheck, lint, and production build**

Run: `npm test && npm run typecheck && npm run lint && npm run build`
Expected: All tests pass, zero TypeScript errors, zero ESLint errors, Vite builds `dist/` cleanly with separate lazy Three.js vendor/scene chunks.

- [ ] **Step 2: Visual browser verification across themes, languages, and viewports**

Start preview server (`npx vite preview --port 4173 --strictPort`) and inspect in browser (desktop `1440x900` and mobile `390x844`):
- English (`en`, LTR) Dark Mode & Light Mode
- Persian (`fa`, RTL) Dark Mode & Light Mode
- Verify: `Hero` is untouched, all 3 WebGL scenes (`NetworkCore3D`, `SkillsConstellation3D`, `ContactSignal3D`) render without console errors, hover/click interactions work, no horizontal overflow occurs, and `Footer` renders cleanly.

- [ ] **Step 3: Fix any visual or console issues discovered during browser audit, re-run verification, and commit**

Run: `npm test && npm run typecheck && npm run lint && npm run build`
Expected: All checks green.
