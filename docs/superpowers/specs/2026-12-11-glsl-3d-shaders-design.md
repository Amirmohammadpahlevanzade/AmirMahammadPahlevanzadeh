# Custom GLSL Shader 3D Scenes — Design Specification

**Date:** 2026-12-11  
**Status:** Draft for Review & Approval  
**Scope:** Complete the custom GLSL shader 3D visual upgrade across `src/components/three/NetworkCore3D.tsx`, `src/components/three/SkillsConstellation3D.tsx`, and `src/components/three/ContactSignal3D.tsx`, aligned with the shader test contracts already introduced in `HEAD` (`620f069`).

---

## 1. Intent & Why

The earlier primitive-geometry Three.js scenes (`BoxGeometry`, `OctahedronGeometry`, `DodecahedronGeometry`, `SphereGeometry` balls, square `PointsMaterial`) looked artificial and toy-like. Commit `620f069` already upgraded `NetworkCore3D.tsx` to a GLSL Fresnel globe with 3,200 Fibonacci lattice particles and introduced shader test contracts in `NetworkCore3D.test.tsx`, `SkillsConstellation3D.test.tsx`, and `ContactSignal3D.test.tsx`, while leaving `SkillsConstellation3D.tsx` and `ContactSignal3D.tsx` unimplemented against those shader contracts.

This specification completes the Stripe / Linear / Vercel-inspired **custom GLSL shader** transformation across all three scenes so every 3D element uses procedural shaders, soft `gl_PointCoord` radial falloff, Fresnel atmospheric glow, and theme-aware blending (`AdditiveBlending` in Dark Mode, `NormalBlending` in Light Mode).

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Unified GLSL Shader Aesthetic Across All 3 Scenes:**
  1. **`NetworkCore3D` (About — Polish on Existing `620f069` Shader Globe):**
     - Preserve the existing 3,200-particle Fibonacci lattice shell, Fresnel obsidian globe (`GLOBE_VERT`/`GLOBE_FRAG`), and great-circle GLSL pulse arcs (`ARC_VERT`/`ARC_FRAG`) passing `NetworkCore3D.test.tsx`.
     - Enhance polish by adding a subtle `BackSide` outer Fresnel atmospheric aura (`SphereGeometry(1.54, 48, 48)`) and cursor-reactive `uPointer` spotlight intensity on the rim without breaking any existing test assertions.
  2. **`SkillsConstellation3D` (Skills — GLSL Morphing Field + Volumetric Shader Beacons):**
     - Replace the `BoxGeometry`/`OctahedronGeometry`/`DodecahedronGeometry` toys with:
       - A **2,400-particle GPU-morphed GLSL topology field** (`Points` with `ShaderMaterial`, soft `gl_PointCoord` radial glow) that morphs smoothly between the `All` three-hub constellation, layered `infrastructure-systems` strata, converging `networking-support` vector streams, and harmonic `professional` lattice.
       - **3 volumetric GLSL Fresnel beacon orbs** (`SphereGeometry(0.46, 40, 40)` with custom GLSL Fresnel/core shader + invisible raycast hit spheres) representing the 3 skill clusters so clicking directly inside the 3D viewport (`onSelectCluster`) continues to work intuitively.
       - **GLSL energy stream curves** connecting the 3 volumetric beacons (`ShaderMaterial` with traveling pulse uniforms).
       - Total `ShaderMaterial` count `>= 5` (exceeding `SkillsConstellation3D.test.tsx`'s `>= 4` requirement), all switching cleanly between `AdditiveBlending` (Dark) and `NormalBlending` (Light) and updating `uPrimary` / `uSecondary` / `uColor` on `setPalette`.
  3. **`ContactSignal3D` (Contact — Layered GLSL Interference Ribbons + Carrier Particle Stream):**
     - Export `createContactSignalScene({ container, initialPalette, getActivityState, createRenderer })` matching `ContactSignal3D.test.tsx`.
     - Replace the flat `PointsMaterial` dots and `TorusGeometry` rings with:
       - **3 layered GLSL volumetric interference wave ribbons** (`PlaneGeometry(6.8, 2.8, 128, 36)` with custom vertex wave harmonics + fragment contour isolines & 2D Gaussian edge fade so all edges dissolve invisibly).
       - **360-particle GLSL carrier stream** (`Points` with `ShaderMaterial` and soft `gl_PointCoord` glow) drifting along the wave crests.
       - Smoothly damped uniforms (`uAmplitude`, `uFrequency`, `uSpeed`, `uPulse`) reacting to `activityState` (`idle`, `typing`, `submitting`, `success`), and all 4 `ShaderMaterial`s switching cleanly to `NormalBlending` in Light Mode with `uPrimary`/`uSecondary` sync.

### Non-Goals
- Modifying `Hero.tsx`, `HeroTopologyMesh.tsx`, `About.tsx`, `Experience.tsx`, `Skills.tsx`, `Certifications*`, `Education.tsx`, `Contact.tsx`, `Navbar.tsx`, or `Footer.tsx`.
- Adding post-processing `EffectComposer` or new npm dependencies.

### Anti-Goals
- Leaving faceted `Box`/`Octahedron`/`Dodecahedron` primitives or raw `PointsMaterial` squares in any scene.
- Breaking `NetworkCore3D.test.tsx`, `SkillsConstellation3D.test.tsx`, `ContactSignal3D.test.tsx`, or any of the existing 20 test files.

---

## 3. Constraints

- Stack: React 19, Vite 8, TypeScript 5.9, `three`.
- All `ShaderMaterial` uniforms (`uPrimary`, `uSecondary`, `uIsDark`, `uTime`, etc.) and `.blending` (`AdditiveBlending` vs `NormalBlending` + `needsUpdate = true` when blending changes) must update in `setPalette(palette)`.
- Every geometry and material must be tracked and disposed in `dispose()`.
- Must pass `npm test` (all 20 test files), `npm run typecheck`, `npm run lint`, `npm run build`, and headless Playwright WebGL visual verification in Dark & Light modes.
