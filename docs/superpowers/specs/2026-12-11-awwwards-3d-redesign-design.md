# Awwwards-Inspired 3D Portfolio Redesign — Design Specification

**Date:** 2026-12-11  
**Status:** Draft for Review & Approval  
**Scope:** Full creative & 3D redesign of all sections outside the Hero (`Navbar`, `About`, `Experience`, `Skills`, `Certifications`, `Education`, `Contact`, `Footer`, and global scroll/atmosphere shell).  
**Preserved Boundary:** `src/components/sections/Hero.tsx` and `src/components/graphics/HeroTopologyMesh.tsx` remain functionally and visually intact.

---

## 1. Intent & Why

The portfolio recently received a full-bleed dark editorial Hero stage (`Hero.tsx`) with studio portraits, kinetic masked typography, and an ambient topology mesh. However, everything below the Hero (`About` through `Contact`, `Navbar`, and `Footer`) still uses standard flat bordered cards on a static CSS grid.

This redesign transforms the entire downstream experience into an **Awwwards-caliber, creative, modern 3D web experience** ("Spatial NOC Command") tailored specifically to Amir Pahlevanzadeh's identity as a Network & Infrastructure Engineer — combining real-time interactive WebGL 3D visualizations, depth-layered spatial UI, scroll-choreographed motion, and editorial typography while keeping all factual content, bilingual EN/FA (RTL) support, and Light/Dark themes crisp and usable.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Real Interactive 3D Elements:** Integrate Three.js WebGL scenes (`NetworkCore3D` in About, `SkillsConstellation3D` in Skills, `ContactSignal3D` in Contact) plus hardware-accelerated 3D perspective/specular cards across Experience, Certifications, and Education.
- **Awwwards Editorial Craft:** Introduce asymmetric Bento grids, oversized editorial typography, a scroll-linked fiber-optic progress trace, subtle noise/grain atmosphere, magnetic/tactile hover physics, and an oversized signature Footer.
- **Seamless Hero Handoff:** Preserve `Hero.tsx` unchanged while crafting a clean atmospheric transition from the `#040812` Hero stage into the redesigned `About` section in both Dark Mode and Light Mode.
- **Full Bilingual (EN/FA + RTL) & Theme Parity:** Every 3D component, HUD label, motion direction, and editorial layout must work seamlessly in both `en` (`ltr`) and `fa` (`rtl`, with `Vazirmatn` and zero broken letter-spacing) and in both Dark Mode (`.dark`) and Light Mode (`:root`).
- **Performance & Accessibility:** Lazy-load WebGL modules after initial Hero paint (`React.lazy` + `Suspense`), pause offscreen 3D rendering loops via `IntersectionObserver`, and provide graceful static/SVG fallbacks for `prefers-reduced-motion` and environments without WebGL (including `jsdom` tests).

### Non-Goals
- Redesigning or altering `Hero.tsx`, `HeroTopologyMesh.tsx`, or hero studio portrait assets (`public/images/hero-portrait-*.webp`).
- Adding a backend server, database, or unverified portfolio case studies/PDF projects not present in `src/content/*`.
- Replacing verified factual text in `src/content/*` with fabricated metrics (e.g., fake uptime percentages, fake bandwidth numbers, or invented clients).

### Anti-Goals
- **Unreadable floating UI:** Text must never sit over busy 3D geometry without sufficient contrast scrims or clear layout separation.
- **WebGL Context Exhaustion:** Mounting too many simultaneous active WebGL contexts or spinning hidden canvases offscreen (must stay within a strict WebGL budget with `IntersectionObserver` pausing).
- **Broken Existing Contracts:** Breaking existing semantic roles, `mailto:`/`tel:`/`t.me`/`wa.me` links, form validation, certification filtering/modal behavior, or test suites.

---

## 3. Constraints

- **Stack:** React 19 (`^19.2.1`), Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `motion/react` (`^12.23.24`), Lucide icons, Radix Dialog, React Hook Form + Zod, Vitest + Testing Library (`jsdom`).
- **3D Engine Compatibility:** React 19 requires either `@react-three/fiber@^9` + `@react-three/drei@^10` + `three` + `@types/three`, OR direct `three` + `@types/three` inside a clean React canvas lifecycle wrapper. (To avoid any React 19 reconciler/peer-dependency fragility during build or tests, the 3D wrapper must be cleanly isolated behind a `Scene3DCanvas` abstraction with `ErrorBoundary` and WebGL capability detection.)
- **Existing Content Source of Truth:** All copy, roles, dates, skills, certifications, education, and contact links come strictly from `src/content/{site,about,experience,skills,certifications,education}.ts`.
- **Existing Test Suite Note:** `LanguageProvider.test.tsx` currently fails 1 assertion because `siteConfigFa.identity.name` in `src/content/site.ts` was updated to `'امیرمحمد پهلوان‌زاده  '` (whereas the test asserts `screen.getByText('امیر')` and `screen.getByText('پهلوان‌زاده')`). This test expectation must be aligned with the current `siteConfigFa.identity.name` (`'امیرمحمد'` / `'پهلوان‌زاده'`), and all test files (`npm test`), `npm run typecheck`, `npm run lint`, and `npm run build` must pass after implementation.
- **Bundle & Initial Load:** Hero must render immediately without blocking on the Three.js chunk. All 3D canvases must be code-split via dynamic `import()` / `React.lazy()`.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **1. Spatial NOC Command (Three.js + Editorial Bento)** | Lazy-loaded interactive Three.js scenes in key anchor sections (`About`, `Skills`, `Contact`) paired with Awwwards Bento layouts, scroll-linked packet-trace timeline (`Experience`), 3D holographic tilt cards (`Certifications`, `Education`), and an editorial `Navbar`/`Footer`. | Adds `three` chunk (~150–180KB gzipped, lazy-loaded); requires WebGL fallback & `IntersectionObserver` pausing. | **Selected** — Maximizes 3D creativity & Awwwards craft while preserving Hero speed, readability, RTL, and Light/Dark parity. |
| **2. Full-Viewport 3D Scrollytelling** | Single fixed WebGL camera flying through a 3D datacenter behind floating HUD panels for the entire page. | Severe legibility and RTL/mobile layout risk for 16+ certifications, detailed job highlights, and contact form; fragile in Light Mode. | **Rejected** |
| **3. Lightweight CSS/SVG 3D Perspective Only** | No WebGL geometry; rely solely on CSS `perspective`/`rotateX`/`rotateY` and typography. | Tiny bundle, zero WebGL overhead, but lacks true interactive 3D meshes and feels conservative compared to Awwwards 3D portfolios. | **Rejected** |

---

## 5. Architecture & Detailed Design

### 5.1 Global Awwwards Shell & Atmospheric Layer (`App.tsx`, `globals.css`, `Navbar`, `Footer`)

- **Scroll Progress Fiber Trace:** A thin (`2px`) glowing cyan-to-indigo scroll progress indicator anchored below the `Navbar` driven by `useScroll()` + `useSpring()` (`scaleX`, origin respecting `ltr`/`rtl`), subtly echoing a live fiber-optic link filling as the visitor traverses sections `01` → `06`.
- **Subtle Film Grain & Ambient Glows:** Keep the topology grid background and add a very low-opacity (`~0.025–0.04`) SVG noise/grain texture overlay (`pointer-events-none`) plus soft radial section ambiance (`--primary-soft` / `--secondary-soft`) that adapts cleanly between Dark (`#060b14`) and Light (`#f8fafc`) themes.
- **Navbar Upgrade (`Navbar.tsx`):**
  - Floating-feeling glass bar (`backdrop-blur-xl`) with subtle specular top/bottom hairline border once scrolled.
  - Monogram brand mark (`AP`) housed in a crisp isometric/3D-framed badge that gently tilts on hover.
  - Active section indicator upgraded to a glowing node dot + smooth `layoutId` pill/underline, preserving all existing `navItems`, `aria-current="location"`, `LanguageToggle`, `ThemeToggle`, and Radix mobile drawer behavior.
- **Hero-to-About Transition:** Keep `<Hero />` completely untouched at the top of `<main>`. Immediately below `<Hero />`, bridge `#040812` into the theme's `--background` via a subtle atmospheric divider bar showing a live node-handoff coordinate line (`SYS.HANDOFF // 01`), ensuring Light Mode transitions purposefully rather than abruptly.
- **Oversized Editorial Footer (`Footer.tsx`):**
  - Transform the footer into an Awwwards-style closing canvas featuring oversized display typography for the identity name (`AMIR PAHLEVANZADEH` / `امیرمحمد پهلوان‌زاده`) clipped/masked with subtle gradient luminance, quick anchor jump links, current status/location line, copyright, and a tactile magnetic "Back to top" button.

---

### 5.2 Shared 3D & Interactive Primitives

1. **`Scene3DCanvas` (`src/components/three/Scene3DCanvas.tsx`):**
   - **WebGL Context Budget:** Maximum 3 WebGL scenes on the page (`About`, `Skills`, `Contact`). Each scene uses `IntersectionObserver` (`rootMargin: '200px'`) so `frameloop` / animation pauses whenever the canvas is scrolled out of view.
   - **Capability & Reduced Motion Guard:** Before mounting Three.js, check:
     - `useReducedMotion()` is `false`
     - `typeof window !== 'undefined'` and `WebGLRenderingContext` is available (via safe `canvas.getContext('webgl2') || canvas.getContext('webgl')` probe wrapped in `try/catch`)
     - Wrapped in a React `ErrorBoundary` + `Suspense` with a stylized 2D/SVG architectural fallback that matches the exact container dimensions (ensuring zero CLS and clean `jsdom` unit testing).
   - **Theme-Aware Palette Hook:** Reads active theme (`dark` vs `light` via `useTheme()`) and supplies synchronized Three.js colors (e.g., `#22d3ee` / `#818cf8` / `#0f172a` in dark mode; `#0e7490` / `#4f46e5` / `#cbd5e1` in light mode) so 3D scenes look intentional in both themes.
   - **Clean Disposal:** Explicitly dispose geometries, materials, and renderer/controls on unmount.

2. **`TiltCard3D` (`src/components/ui/TiltCard3D.tsx`):**
   - Reusable hardware-accelerated 3D perspective card (`perspective(1000px)` + smooth spring `rotateX`/`rotateY`) with a cursor-reactive radial specular sheen (`--primary-soft` highlight following pointer coordinates).
   - Automatically disables tilt on touch/coarse pointers and when `prefers-reduced-motion` is enabled.

3. **`SectionHeading` Upgrade (`src/components/layout/SectionHeading.tsx`):**
   - Upgrade from a simple small label to an editorial architectural header: oversized split/masked display title, crisp monospace section index (`01 // ABOUT`) inside a micro-framed chip, subtle animated hairline rule on viewport entry, and optional right/end-aligned live telemetry badge or summary counter.

---

### 5.3 Section-by-Section Redesign

#### `01` — About (`src/components/sections/About.tsx` + `src/components/three/NetworkCore3D.tsx`)
- **Layout:** 12-column Asymmetric Spatial Bento Grid:
  - **Left/Start (7 cols):** Editorial bio narrative with elevated lead typography, subtle vertical structural rail, and interactive focus-area chips (`focusAreas`) that pulse/highlight corresponding connections when hovered.
  - **Right/End (5 cols — Upper):** **Interactive 3D Network Core (`NetworkCore3D`)** — A WebGL scene inside a framed glass telemetry viewport featuring:
    - An icosahedron/torus-knot wireframe + glowing inner core representing the network backbone.
    - 6 orbiting satellite nodes mapped to `aboutContent.focusAreas`, connected by fiber-optic arcs with traveling light pulses.
    - Smooth pointer-reactive tilt/orbit rotation + subtle drag-to-inspect interaction (no scroll hijacking — zoom disabled).
    - Hovering a focus-area chip in the bio or inside the viewport highlights its node/link in the 3D core.
  - **Bottom Bento Strip (12 cols, 3-up cards):** The 3 verified `atAGlance` items (`Current Role`, `Location`, `Education in Progress`) rendered as `TiltCard3D` architectural cards with index numbers (`01.A`, `01.B`, `01.C`) and crisp icons.

#### `02` — Experience (`src/components/sections/Experience.tsx`)
- **Layout:** **3D-Depth Packet-Trace Timeline**:
  - Replace the flat list with a choreographed vertical timeline whose central spine is a **scroll-driven glowing packet trace** (`useScroll` on the section container + `useTransform` driving a vertical beam and traveling packet indicator).
  - Each of the 3 work-history entries (`ACO Battery`, `sarvpos.com`, `Dics Group`) is rendered in a staggered/depth-layered `TiltCard3D` module:
    - Left/Start rail node with animated sonar ring for `isCurrent: true`.
    - Card header with role (`h3`), company pill, employment/work-mode/location metadata, and tabular date/duration badge (`Mar 2026 – Present`, `10 mos`, etc.).
    - Structured highlights list with subtle hover accentuation and skill chips (`Virtualization`, `Veeam Backup & Replication`, `Windows Server`).
  - Preserves all semantic headings (`h3`) and full text content for screen readers and `Experience.test.tsx`.

#### `03` — Skills (`src/components/sections/Skills.tsx` + `src/components/three/SkillsConstellation3D.tsx`)
- **Layout:** **Interactive 3D Topology Constellation + Synchronized Skill Matrix**:
  - **Top / Interactive Stage (Desktop & Tablet, responsive compact height on mobile):** A full-width Three.js **3D Node Constellation** displaying 3 interconnected spatial clusters matching `skillsContent.groups` (`Infrastructure & Systems`, `Networking & Support`, `Professional`):
    - Each cluster is a distinct 3D hub geometry (e.g., stacked server-rack wireframe prism for Infrastructure, octahedral router core for Networking, geodesic node for Professional) surrounded by orbiting sub-nodes for its skills.
    - Users can click or hover cluster tabs (or click nodes in the 3D scene) to smoothly focus/highlight a cluster (`All` vs `Infrastructure` vs `Networking` vs `Professional`), animating camera target & emissive intensity.
  - **Synchronized Bento Skill Matrix Below:** 3 structured columns/cards (`TiltCard3D`) displaying every verified skill in `skillsContent.groups` clearly in the DOM (always readable without needing to click inside WebGL, maintaining keyboard navigation and accessibility). Selecting/hovering a card highlights its corresponding 3D cluster above, and vice versa.

#### `04` — Certifications (`src/components/sections/Certifications.tsx` + `CertificationsExplorer.tsx`)
- **Layout:** **Holographic 3D Credential Vault**:
  - **Header & Telemetry Counter:** Pair `SectionHeading` with an architectural 3D-tilted summary dock showing computed `totalCertifications` and `totalIssuers` (localized numerals in `fa`).
  - **Animated Category Filter Bar:** Pill filter tabs (`all`, `networking`, `security`, `systems-virtualization`, `linux`, `help-desk-hardware`) powered by `motion` `layoutId` sliding active capsule, fully RTL-safe.
  - **Holographic Credential Cards:** Upgrade every card to a `TiltCard3D` vault card with:
    - Cursor-reactive holographic foil / specular edge glow (cyan-indigo gradient for official certificates; muted slate/emerald tint for free course completions so the distinction remains immediately clear).
    - Layered visual hierarchy: Issuer badge + category tag at top, bold credential title (`h3`), formatted date (Gregorian EN / Jalali FA) & duration chip, copyable `credentialId` pill (rendered strictly when `credentialId` exists), and action bar (`View Details` modal trigger + external `Verify` link when `issuerWebsite` exists).
  - **Upgraded Detail Modal (`Dialog`):** Styled as a sleek dark/light glass inspection sheet with certificate preview image (`/certs/<slug>.png` when present, preserving `onError` reset behavior across modal switches), full metadata grid, copy ID action, and verification link.

#### `05` — Education (`src/components/sections/Education.tsx`)
- **Layout:** **Dual Architectural Chambers**:
  - Two balanced, high-craft `TiltCard3D` cards (`Master's Degree, Information Technology` & `Bachelor's Degree, Computer Engineering`) featuring subtle isometric wireframe SVG watermarks inside each card, glowing live pulse indicator for `In progress`, period telemetry badge, and crisp institution footer.

#### `06` — Contact (`src/components/sections/Contact.tsx` + `ContactForm.tsx` + `src/components/three/ContactSignal3D.tsx`)
- **Layout:** **3D Signal Beacon + NOC Comms Terminal**:
  - **Start Column (5 cols):**
    - Compact **3D Signal Waveform / Dish Beacon (`ContactSignal3D`)** rendered in Three.js: a sleek 3D undulating frequency grid / signal rings whose amplitude and pulse speed subtly respond to interaction state (idle calm wave → active typing ripple when the user focuses/types in the form → bright confirmation burst on `submitState === 'success'`).
    - Below the 3D beacon: Factual role/location card + tactile direct-channel link buttons (`Email`, `Mobile`, `Telegram`, `WhatsApp`, `LinkedIn`, `GitHub`) rendered conditionally from `siteConfig.links` with `dir="ltr"` values and magnetic hover feedback.
  - **End Column (7 cols):**
    - Upgraded `ContactForm` styled as an atmospheric NOC transmission terminal (`SYS.TRANSMIT // DIRECT MESSAGE`) with crisp focus-glow inputs, clear Zod validation alerts, loading state, error banner, and success confirmation state.

---

## 6. What's Left to the Builder

- Selecting between `@react-three/fiber` v9 (+ `@react-three/drei`) or pure `three` inside `Scene3DCanvas` depending on clean React 19 + Vite 8 + Vitest compatibility (the architecture isolates 3D components under `src/components/three/` so either implementation fits cleanly behind the same lazy boundary).
- Exact GLSL/Three.js shader parameters, geometry vertex counts, damping constants, and responsive canvas heights (`clamp` values) tuned via visual browser inspection.
- Writing/updating unit tests (`src/components/three/__tests__/`, `LanguageProvider.test.tsx` name expectation alignment, and regression checks for all redesigned sections) and verifying via headless browser screenshots in both `en` (LTR) and `fa` (RTL), Dark and Light themes.
