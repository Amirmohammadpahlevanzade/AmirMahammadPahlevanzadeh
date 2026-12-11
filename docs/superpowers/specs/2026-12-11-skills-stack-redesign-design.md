# Skills Section Redesign — 3D Infrastructure Stack Explorer

**Date:** 2026-12-11  
**Status:** Draft for Review & Approval  
**Scope:** Complete redesign of the `Skills` section (`src/components/sections/Skills.tsx`) and replacement of its 3D visualization (`src/components/three/InfrastructureStack3D.tsx`, removing `src/components/three/SkillsConstellation3D.tsx`).

---

## 1. Intent & Why

The previous `Skills` layout placed a standalone 3D particle box above three identical vertical cards. Visually and conceptually, the 3D field felt disconnected and decorative rather than communicating anything meaningful about Amir's capabilities as a Network & Infrastructure Engineer.

This redesign replaces both the layout and the 3D scene with a unified **12-column Interactive 3-Tier Infrastructure Stack Explorer**:
- **3D Layer Stack (`lg:col-span-5`):** Three stacked architectural glass/shader plates representing the three real operational layers of infrastructure engineering (`L1: Infrastructure & Systems`, `L2: Networking & Support`, `L3: Professional Operations`) linked by vertical fiber-optic pulse conduits.
- **Layered Bento Stack Matrix (`lg:col-span-7`):** Three stacked horizontal capability tiers (`L1`, `L2`, `L3`) paired directly with the 3D layers. Hovering or clicking any tier (in the Bento list, filter pills, or directly on the 3D plate) smoothly separates and illuminates that layer in 3D space while keeping all 20 verified skills scannable in the DOM.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Semantic 3D Architecture:** Make the 3D element a direct, interactive spatial diagram of the 3 skill layers ordered top-to-bottom (`L1` top `y = +0.78` -> `L2` middle `y = 0` -> `L3` bottom `y = -0.78`) so each 3D plate aligns 1:1 horizontally with its corresponding Bento tier card (`L1 -> L2 -> L3`, matching `src/content/skills.ts`), NOT an abstract floating particle cloud or toy polyhedra.
- **Razor-Sharp GLSL Shader Plates (No Blocky Primitives):** Render each layer as a high-precision GLSL shader plate (`PlaneGeometry` with fragment SDF rounded corners, crisp `smoothstep` border rim, internal blueprint micro-grid, and cursor/active glow) plus subtle GLSL vertical fiber-optic conduits and traveling signal pulses linking L1 ↔ L2 ↔ L3.
- **Asymmetric 12-Column Bento Layout:** Replace the 3 equal vertical columns with a 5/7 split pairing a sticky/balanced 3D Stack Viewport alongside 3 architectural horizontal Bento tier cards (`TiltCard3D`) with layer badges (`L1 // 07`, `L2 // 07`, `L3 // 06`), synchronized filter pills (`All` + 3 groups), and structured skill chips.
- **Full EN/FA (RTL) & Light/Dark Theme Parity:** Work seamlessly in both LTR and RTL (logical spacing, localized layer tags/digits where appropriate, `Vazirmatn` safe) and adapt shader blending (`AdditiveBlending` in Dark Mode, `NormalBlending` with crisp teal/indigo contrast in Light Mode).

### Non-Goals
- Modifying `Hero.tsx`, `About.tsx`, `Experience.tsx`, `Certifications*`, `Education.tsx`, `Contact.tsx`, `Navbar.tsx`, or `Footer.tsx`.
- Adding unverified skills or proficiency percentages outside `src/content/skills.ts`.

### Anti-Goals
- Leaving `SkillsConstellation3D.tsx` around as dead code after replacing it.
- Hiding skills behind collapsed tabs so recruiters or screen readers cannot read all 20 skills at a glance.
- Returning to raw `BoxGeometry` cubes or abstract unlabelled dots.

---

## 3. Constraints

- **Stack:** React 19, Vite 8, TypeScript 5.9, Tailwind CSS v4, `motion/react`, `three`.
- **Content Source of Truth:** Strictly driven by `getSkillsContent(language)` in `src/content/skills.ts` (`groups[0]` -> L1 `infrastructure-systems`, `groups[1]` -> L2 `networking-support`, `groups[2]` -> L3 `professional`).
- **Lifecycle & Fallbacks:** Must mount through `Scene3DCanvas` (lazy-loaded via `React.lazy`, `IntersectionObserver` active/pause, `ErrorBoundary`, `webglcontextlost`, `useReducedMotion` + `jsdom` SVG fallback showing the 3 stacked isometric layers cleanly).
- **Testing & Build:** All tests (`npm test`), `npm run typecheck`, `npm run lint`, and `npm run build` must pass, with visual Playwright verification in Dark & Light modes and EN/FA.

---

## 4. Detailed Architecture

### 4.1 `InfrastructureStack3D.tsx` (Replaces `SkillsConstellation3D.tsx`)
- **Exports:**
  - `InfrastructureLayerInput` (`id`, `title`, `code`, `skillCount`)
  - `InfrastructureStack3DProps` (`layers`, `activeLayerId`, `hoveredLayerId`, `onSelectLayer`, `onHoverLayer`, `ariaLabel`)
  - `createInfrastructureStackScene({ container, initialPalette, layers, getActiveLayerId, getHoveredLayerId, onSelectLayer, onHoverLayer, createRenderer? })`
  - Default and named `InfrastructureStack3D`.
- **3D Scene Composition:**
  - Isometric-angled camera (`fov = 36`, gentle tilt looking at the 3-layer stack) with subtle pointer parallax and `pointerleave` reset.
  - **3 Stacked GLSL Shader Plates (`L1` top `y = +0.78`, `L2` middle `y = 0`, `L3` bottom `y = -0.78`):**
    - Each plate is a `PlaneGeometry(3.2, 2.05, 1, 1)` tilted horizontally (`rotation.x = -Math.PI / 2`) with a custom GLSL fragment shader computing:
      - Signed-distance rounded rectangle (`sdRoundedBox`) with crisp anti-aliased edge (`smoothstep`)
      - Luminous architectural border stroke + corner telemetry ticks
      - Subtle internal blueprint grid (`fract(uv * vec2(12.0, 8.0))`) + diagonal glass sheen
      - Smoothly damped `uFocus` uniform: when hovered or selected, the plate glides slightly forward/upward (`+z`/`+y` separation) and brightens its border & grid; unselected plates when a filter is active dim gracefully (`0.38` intensity).
  - **Vertical Fiber-Optic Conduits (`L1 ↔ L2 ↔ L3`):**
    - 4 vertical/curved GLSL `Line` conduits at the four inner corners of the stack with animated traveling packet pulses (`exp(-d * d * 95.0)`), visually connecting hardware -> network -> operations.
  - **Interactive Raycast:**
    - Hovering or clicking any of the 3 plate meshes sets `cursor: pointer`, invokes `onHoverLayer(id)` on hover, and toggles `onSelectLayer(id)` on click.
  - **SVG Fallback (`InfrastructureStackFallback`):**
    - Clean isometric 3-layer stacked SVG diagram highlighting whichever layer (`L1`/`L2`/`L3`) is currently active/hovered.

### 4.2 `Skills.tsx` (12-Column Interactive Stack Explorer)
- **Header & Filter Bar:**
  - `SectionHeading` (`03 // Skills`, `Core Capabilities`) with synchronized interactive filter pills (`All` / `همه` + `L1`, `L2`, `L3` group titles) in `SectionHeading`'s `aside` slot or directly above the explorer.
- **12-Column Asymmetric Split (`grid-cols-1 lg:grid-cols-12 gap-6 items-stretch`):**
  - **Start Column (`lg:col-span-5`):** Sticky/framed 3D Infrastructure Stack Viewport (`min-h-[340px] lg:min-h-[460px]`) with header telemetry (`SYS.STACK // 3-TIER ARCH`), active layer badge (`L1` / `L2` / `L3` / `ALL`), lazy-loaded `InfrastructureStack3D`, and subtle layer legend bar at the bottom (`L1 Infrastructure` / `L2 Network` / `L3 Operations`) aligned 1:1 with the top-to-bottom order of the 3D plates, filter pills, and Bento cards.
  - **End Column (`lg:col-span-7`):** 3 stacked horizontal `TiltCard3D` Bento tier cards (`L1`, `L2`, `L3`), each displaying:
    - Top bar: Layer tag (`L1`..`L3` / localized), Icon, Group Title (`h3`), skill count (`07` / `06`), and interactive focus toggle (`aria-pressed`).
    - Skill Chips Grid: Clean wrapped/2-3 column interactive skill pills with micro-dot accents, staying crisp and scannable at all times while highlighting the active tier (`data-active="true"`) and dimming non-selected tiers slightly when filtered (`opacity-55`).

---

## 5. What's Left to the Builder

- Exact isometric camera angle, SDF border thickness, and vertical separation offset tuned during live Playwright Dark/Light inspection.
- Updating `Skills.test.tsx` and replacing `SkillsConstellation3D.test.tsx` with `InfrastructureStack3D.test.tsx` to verify the 3-layer stack scene, raycast selection, theme blending (`NormalBlending` in Light Mode), and disposal.
