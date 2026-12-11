# Custom GLSL Shader 3D Scenes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the primitive-geometry 3D visuals in `SkillsConstellation3D.tsx` (Core Capabilities) and `ContactSignal3D.tsx` with custom GLSL shader-driven volumetric fields/ribbons, and polish `NetworkCore3D.tsx` with an outer `BackSide` Fresnel atmospheric halo and cursor spotlight.

**Architecture:** Build pure `three` scene factories (`createNetworkCoreScene`, `createSkillsConstellationScene`, `createContactSignalScene`) backed by custom GLSL vertex/fragment `ShaderMaterial`s with soft `gl_PointCoord` radial falloff, Fresnel rim lighting, and theme-synchronized blending (`AdditiveBlending` in Dark Mode, `NormalBlending` in Light Mode) inside the existing `Scene3DCanvas` lifecycle wrapper.

**Tech Stack:** React 19, TypeScript 5.9, `three`, GLSL (`ShaderMaterial`), Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-11-glsl-3d-shaders-design.md`

## Global Constraints

- Preserve all existing component props (`NetworkCore3DProps`, `SkillsConstellation3DProps`, `ContactSignal3DProps`) and `Hero.tsx` / layout sections untouched.
- Update `ShaderMaterial` uniforms (`uPrimary`, `uSecondary`, `uIsDark`, `uTime`) and `.blending` (`AdditiveBlending` vs `NormalBlending`, with `needsUpdate = true` when blending changes) inside `setPalette(palette)`.
- Track and dispose every `BufferGeometry`, `Material`, and `WebGLRenderer` inside `dispose()`.
- Pass all 20 test files, `npm run typecheck`, `npm run lint`, and `npm run build`, and visually verify in headless Playwright WebGL.

## Review Focus

1. **`NormalBlending` vs `AdditiveBlending` Switching:** Switching Dark ↔ Light via `setPalette` must update `mat.blending` AND set `mat.needsUpdate = true` so Three.js recompiles the blending pipeline without recreating the scene.
2. **Morphing Attribute Alignment (`SkillsConstellation3D`):** `aPosAll`, `aPosInfra`, `aPosNet`, `aPosPro`, and `aSeed` must share exact vertex count (`2,400`) and stay normalized so weights never overshoot or clip outside camera frustum.
3. **Interactive Raycast Hit Targets (`SkillsConstellation3D`):** Replacing toy polyhedra with shader beacons must preserve raycast clicking on the 3 spatial hit volumes (`onSelectCluster`) and cursor pointer feedback.
4. **Gaussian Edge Fade (`ContactSignal3D`):** All 3 interference ribbon planes must dissolve smoothly to `alpha = 0` at UV boundaries in fragment shaders so no rectangular plane edges appear in either Dark or Light mode.
5. **Cleanup & No WebGL Leaks:** `ResizeObserver` callbacks must use `renderer.setSize(w, h, false)` and `dispose()` must release every created buffer, shader, and DOM listener.

---

### Task 1: Upgrade `SkillsConstellation3D.tsx` (Core Capabilities) to GPU-Morphed GLSL Particle Field & Volumetric Shader Beacons

**Files:**
- Modify: `src/components/three/SkillsConstellation3D.tsx`
- Test: `src/components/three/__tests__/SkillsConstellation3D.test.tsx`

**Interfaces:**
- Keeps `SkillsClusterInput`, `SkillsConstellation3DProps`, `CreateSkillsConstellationOptions`, `createSkillsConstellationScene`, `SkillsConstellation3D` (named & default).

- [ ] **Step 1: Verify `SkillsConstellation3D.test.tsx` currently fails RED**

Run: `npx vitest run src/components/three/__tests__/SkillsConstellation3D.test.tsx`
Expected: FAIL (`expected 0 to be greater than or equal to 2000`).

- [ ] **Step 2: Implement GPU-morphed 2,400-particle GLSL topology field + 3 volumetric Fresnel shader beacons + GLSL fiber bridges in `src/components/three/SkillsConstellation3D.tsx`**

- Precompute 2,400 particle positions across 4 architectural formations (`position` = unified 3-hub galaxy, `aPosInfra` = stacked isometric rack strata, `aPosNet` = converging hyperbolic routing streams, `aPosPro` = balanced harmonic lattice) + `aSeed`.
- Custom vertex/fragment `ShaderMaterial` for `Points` with smoothly damped morph weights (`uWInfra`, `uWNet`, `uWPro`), subtle curl drift (`uTime`), and radial Gaussian `gl_PointCoord` glow.
- 3 volumetric `SphereGeometry(0.46, 40, 40)` shader beacons (Fresnel rim + inner energy core) + invisible raycast hit spheres for `onSelectCluster` clicking + 3 GLSL pulse-arc bridges (`ShaderMaterial` lines).
- In `setPalette(palette)`, update `uPrimary`/`uSecondary`/`uColor`/`uIsDark`, switch all shader materials to `NormalBlending` (`!palette.isDark`) or `AdditiveBlending` (`palette.isDark`), and set `needsUpdate = true` when blending changes.
- Use `renderer.setSize(w, h, false)` in `ResizeObserver`.

- [ ] **Step 3: Run `SkillsConstellation3D.test.tsx`, `Skills.test.tsx`, and `typecheck`**

Run: `npx vitest run src/components/three/__tests__/SkillsConstellation3D.test.tsx src/components/sections/__tests__/Skills.test.tsx && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/three/SkillsConstellation3D.tsx
git commit -m "feat: upgrade SkillsConstellation3D to GPU-morphed GLSL field and shader beacons"
```

---

### Task 2: Upgrade `ContactSignal3D.tsx` to Layered GLSL Interference Ribbons & Particle Carrier Stream

**Files:**
- Modify: `src/components/three/ContactSignal3D.tsx`
- Test: `src/components/three/__tests__/ContactSignal3D.test.tsx`

**Interfaces:**
- Produces `createContactSignalScene({ container, initialPalette, getActivityState, createRenderer? }): Scene3DHandle` alongside `SignalActivityState`, `ContactSignal3DProps`, `ContactSignal3D`.

- [ ] **Step 1: Verify `ContactSignal3D.test.tsx` currently fails RED**

Run: `npx vitest run src/components/three/__tests__/ContactSignal3D.test.tsx`
Expected: FAIL (`createContactSignalScene is not a function`).

- [ ] **Step 2: Implement layered GLSL interference ribbons + 360-particle carrier stream in `src/components/three/ContactSignal3D.tsx`**

- Export `createContactSignalScene` accepting `{ container, initialPalette, getActivityState, createRenderer? }`.
- Create 3 layered `PlaneGeometry(6.8, 2.8, 128, 36)` interference wave ribbons with custom vertex wave harmonics (`uAmplitude`, `uFrequency`, `uTime`) and fragment contour isolines + 2D Gaussian edge fade (so edges dissolve cleanly).
- Create a 360-particle GLSL `Points` stream (`ShaderMaterial` with radial `gl_PointCoord` glow) riding the wave crests.
- React smoothly to `getActivityState()` (`idle`, `typing`, `submitting`, `success`), update `uPrimary`/`uSecondary`/`uIsDark` and `NormalBlending`/`AdditiveBlending` in `setPalette`, and use `renderer.setSize(w, h, false)` in `ResizeObserver`.

- [ ] **Step 3: Run `ContactSignal3D.test.tsx`, `Contact.test.tsx`, and `typecheck`**

Run: `npx vitest run src/components/three/__tests__/ContactSignal3D.test.tsx src/components/sections/__tests__/Contact.test.tsx && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/three/ContactSignal3D.tsx
git commit -m "feat: upgrade ContactSignal3D to layered GLSL interference ribbons and particle stream"
```

---

### Task 3: Polish `NetworkCore3D.tsx` Outer Fresnel Atmospheric Halo & Pointer Spotlight

**Files:**
- Modify: `src/components/three/NetworkCore3D.tsx`
- Test: `src/components/three/__tests__/NetworkCore3D.test.tsx`

**Interfaces:**
- Preserves `NetworkCore3DProps`, `CreateNetworkCoreOptions`, `createNetworkCoreScene`, and `NetworkCore3D`.

- [ ] **Step 1: Add test assertion in `NetworkCore3D.test.tsx` for outer atmospheric halo (`BackSide` `ShaderMaterial`)**

Assert that the scene contains a `BackSide` `ShaderMaterial` atmospheric halo mesh in addition to the Fresnel globe, 3,200 Fibonacci particles, and pulse arcs.

- [ ] **Step 2: Run `NetworkCore3D.test.tsx` to verify RED**

Run: `npx vitest run src/components/three/__tests__/NetworkCore3D.test.tsx`
Expected: FAIL (`BackSide` halo mesh not found yet).

- [ ] **Step 3: Add `BackSide` Fresnel atmospheric halo + `uPointer` rim highlight in `src/components/three/NetworkCore3D.tsx`**

- Add a `SphereGeometry(1.54, 48, 48)` `BackSide` `ShaderMaterial` outer aura synced with `setPalette` (`uPrimary`, `uSecondary`, `uIsDark`) and disposed in `dispose()`.
- Pass normalized pointer coordinates (`uPointer`) into `GLOBE_FRAG` for subtle specular cursor warmth on the globe surface.

- [ ] **Step 4: Run `NetworkCore3D.test.tsx`, `About.test.tsx`, and `typecheck`**

Run: `npx vitest run src/components/three/__tests__/NetworkCore3D.test.tsx src/components/sections/__tests__/About.test.tsx && npm run typecheck`
Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/components/three/NetworkCore3D.tsx src/components/three/__tests__/NetworkCore3D.test.tsx
git commit -m "feat: add outer Fresnel atmospheric halo and cursor spotlight to NetworkCore3D"
```

---

### Task 4: Full Verification, Production Build, and Playwright WebGL Visual Audit

**Files:**
- Verify: entire workspace (`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and Playwright screenshots of Dark & Light modes across `About`, `Skills`, and `Contact`).

- [ ] **Step 1: Run full test suite, typecheck, lint, and build**

Run: `npm test && npm run typecheck && npm run lint && npm run build`
Expected: All 20 test files pass, 0 TypeScript errors, 0 ESLint errors, clean Vite build.

- [ ] **Step 2: Visual browser verification on `vite preview` in Dark & Light modes**

Inspect rendered WebGL screenshots of `About` (`NetworkCore3D`), `Skills` (`SkillsConstellation3D` — including switching clusters!), and `Contact` (`ContactSignal3D`) in both Dark Mode and Light Mode to confirm zero toy geometry, crisp glow/contrast, and zero console errors.
