# Skills 3D Infrastructure Stack Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `Skills.tsx` into a 12-column Interactive 3-Tier Infrastructure Stack Explorer (`lg:col-span-5` 3D stack + `lg:col-span-7` horizontal Bento tier cards) and replace `SkillsConstellation3D.tsx` with `InfrastructureStack3D.tsx` using GLSL SDF rounded shader plates and vertical fiber-optic conduits.

**Architecture:** `InfrastructureStack3D.tsx` renders 3 stacked GLSL shader plates (`L1` top `y = +0.78`, `L2` middle `y = 0`, `L3` bottom `y = -0.78`) linked by 4 corner fiber-optic pulse conduits inside `Scene3DCanvas`, supporting raycast hover/click (`onHoverLayer`, `onSelectLayer`), pointer parallax with `pointerleave` reset, and theme-aware blending (`AdditiveBlending` Dark / `NormalBlending` Light). `Skills.tsx` pairs the 3D viewport with 3 stacked `TiltCard3D` Bento tier cards (`L1 -> L2 -> L3`) synchronized bidirectionally via filter pills and card hover/click.

**Tech Stack:** React 19, TypeScript 5.9, Tailwind CSS v4, `motion/react`, `three`, GLSL (`ShaderMaterial`), Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-11-skills-stack-redesign-design.md`

## Global Constraints

- Strictly consume verified skills from `src/content/skills.ts` (`getSkillsContent(language)`), preserving all 20 skills in DOM for accessibility and EN/FA (RTL) support.
- Align `L1 -> L2 -> L3` 1:1 top-to-bottom across 3D plates, legend, filter pills, and Bento cards.
- Remove `src/components/three/SkillsConstellation3D.tsx` and `src/components/three/__tests__/SkillsConstellation3D.test.tsx` cleanly after replacing them with `InfrastructureStack3D.tsx` and `InfrastructureStack3D.test.tsx`.
- Update `ShaderMaterial` `.blending` (`AdditiveBlending` vs `NormalBlending`, with `needsUpdate = true`) in `setPalette` and dispose all geometries, materials, listeners, and renderer in `dispose()`.

## Review Focus

1. **1:1 Visual Alignment & RTL Symmetry:** `L1` (`y = +0.78`), `L2` (`y = 0`), `L3` (`y = -0.78`) align top-to-bottom with the 3 Bento tier cards, and logical CSS (`ps-`, `pe-`, `ms-`, `me-`) keeps RTL Persian layouts flush with zero horizontal overflow.
2. **Light Mode Contrast & Blending Switch:** `NormalBlending` in Light Mode keeps SDF rounded plates, blueprint grid lines, and fiber-optic conduits crisp without white-out; `needsUpdate = true` triggers on blending changes.
3. **Interactive Hover & Click Sync:** Hovering/clicking either a 3D plate or a Bento tier card/pill updates `hoveredLayerId` / `activeLayerId` smoothly, while `pointerleave` resets pointer parallax and hover cleanly.
4. **No Dead Code or Stale Imports:** `SkillsConstellation3D` is completely removed with zero lingering references in `src/` or `dist/`.
5. **Fallback & Disposal:** `InfrastructureStackFallback` renders 3 isometric SVG layers matching `activeLayerId`/`hoveredLayerId` in `jsdom` and reduced-motion environments; `dispose()` removes all listeners (`pointermove`, `pointerleave`, `click`) and disposes all GPU resources.

---

### Task 1: Build `InfrastructureStack3D.tsx` GLSL 3-Layer Stack & Unit Tests

**Files:**
- Create: `src/components/three/InfrastructureStack3D.tsx`
- Create: `src/components/three/__tests__/InfrastructureStack3D.test.tsx`

**Interfaces:**
- Produces in `src/components/three/InfrastructureStack3D.tsx`:
  - `export interface InfrastructureLayerInput { id: string; title: string; code: string; skillCount: number }`
  - `export interface InfrastructureStack3DProps { layers: InfrastructureLayerInput[]; activeLayerId: string | null; hoveredLayerId?: string | null; onSelectLayer: (id: string | null) => void; onHoverLayer?: (id: string | null) => void; ariaLabel: string }`
  - `export interface CreateInfrastructureStackOptions { container: HTMLElement; initialPalette: ScenePalette; layers: InfrastructureLayerInput[]; getActiveLayerId: () => string | null; getHoveredLayerId?: () => string | null; onSelectLayer: (id: string | null) => void; onHoverLayer?: (id: string | null) => void; createRenderer?: () => THREE.WebGLRenderer }`
  - `export function createInfrastructureStackScene(options: CreateInfrastructureStackOptions): Scene3DHandle`
  - Named & default export `InfrastructureStack3D`.

- [ ] **Step 1: Write failing test in `src/components/three/__tests__/InfrastructureStack3D.test.tsx`**

Test:
- Builds 3 GLSL SDF shader plates ordered top-to-bottom (`L1` highest `y > 0`, `L2` middle `y === 0`, `L3` lowest `y < 0`) + 4 vertical fiber-optic conduit lines (`ShaderMaterial`).
- Switching `setPalette(lightPalette)` updates `uPrimary`/`uSecondary`, sets `NormalBlending`, and increments `mat.version` (`needsUpdate`).
- Clicking a raycasted layer invokes `onSelectLayer`, and `dispose()` disposes renderer and clears canvas.

- [ ] **Step 2: Run test to verify RED**

Run: `npx vitest run src/components/three/__tests__/InfrastructureStack3D.test.tsx`
Expected: FAIL (module `@/components/three/InfrastructureStack3D` does not exist).

- [ ] **Step 3: Implement `src/components/three/InfrastructureStack3D.tsx`**

Implement:
- `PLATE_VERT` / `PLATE_FRAG`: SDF rounded rectangle (`sdRoundedBox`), anti-aliased border rim, corner telemetry ticks, internal blueprint micro-grid (`fract(vUv * vec2(12.0, 8.0))`), diagonal glass reflection, and `uFocus` luminance boost.
- `CONDUIT_VERT` / `CONDUIT_FRAG`: 4 corner vertical fiber-optic conduits linking `L1` (`+0.78`) ↔ `L3` (`-0.78`) with traveling pulse packets.
- Smoothly damped plate forward/vertical elevation (`+z` glide on hover/select), raycast `pointermove` (`onHoverLayer`), `pointerleave` reset, `click` (`onSelectLayer`), `ResizeObserver` `setSize(w, h, false)`, and `InfrastructureStackFallback` isometric SVG.

- [ ] **Step 4: Run test and typecheck**

Run: `npx vitest run src/components/three/__tests__/InfrastructureStack3D.test.tsx && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/components/three/InfrastructureStack3D.tsx src/components/three/__tests__/InfrastructureStack3D.test.tsx
git commit -m "feat: add InfrastructureStack3D with 3-tier GLSL SDF plates and fiber conduits"
```

---

### Task 2: Redesign `Skills.tsx` into 12-Col Infrastructure Stack Explorer & Remove `SkillsConstellation3D`

**Files:**
- Modify: `src/components/sections/Skills.tsx`
- Modify: `src/components/sections/__tests__/Skills.test.tsx`
- Remove: `src/components/three/SkillsConstellation3D.tsx`
- Remove: `src/components/three/__tests__/SkillsConstellation3D.test.tsx`

**Interfaces:**
- Preserves `export function Skills(): JSX.Element`.

- [ ] **Step 1: Update `src/components/sections/__tests__/Skills.test.tsx` with failing assertions for the redesigned Stack Explorer**

Assert:
- Renders all 3 groups (`Infrastructure & Systems`, `Networking & Support`, `Professional`) and verified skills in EN & FA.
- Renders `L1`, `L2`, `L3` tier markers (`L1`..`L3` in EN, localized in FA), interactive filter buttons (`All` / `همه` + 3 group tabs), and `3D infrastructure stack` viewport (`role="img"`).
- Hovering or clicking a tier card/tab updates `data-active="true"` and active stack readout badge.

- [ ] **Step 2: Run `Skills.test.tsx` to verify RED**

Run: `npx vitest run src/components/sections/__tests__/Skills.test.tsx`
Expected: FAIL on missing `L1`/`L2`/`L3` stack explorer elements and `3D infrastructure stack` aria-label.

- [ ] **Step 3: Implement redesigned `Skills.tsx` and delete `SkillsConstellation3D*`**

- 12-col asymmetric split (`lg:col-span-5` sticky/framed 3D Stack Viewport + `lg:col-span-7` 3 stacked horizontal `TiltCard3D` Bento tier cards ordered `L1 -> L2 -> L3`).
- Bidirectional hover/click synchronization between filter pills (`All` + `L1`/`L2`/`L3`), Bento tier cards, legend buttons, and `InfrastructureStack3D`.
- Delete `src/components/three/SkillsConstellation3D.tsx` and `src/components/three/__tests__/SkillsConstellation3D.test.tsx`.

- [ ] **Step 4: Run full verification (`npm test && npm run typecheck && npm run lint && npm run build`)**

Expected: 20/20 test files pass, 0 TypeScript errors, 0 ESLint errors, clean Vite build.

- [ ] **Step 5: Visual browser verification on `vite preview` (Dark & Light, EN & FA, Desktop & Mobile)**

Inspect rendered screenshots of `Skills` in Dark Mode, Light Mode, and Mobile RTL to verify 1:1 stack alignment, crisp GLSL rounded plates, zero clipping, and zero console errors, then commit `Skills.tsx`, tests, and rebuilt `dist/`.
