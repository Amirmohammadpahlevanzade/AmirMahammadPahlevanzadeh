import * as React from 'react';
import * as THREE from 'three';
import {
  Scene3DCanvas,
  type Scene3DHandle,
} from '@/components/three/Scene3DCanvas';
import type { ScenePalette } from '@/lib/webgl';

export interface InfrastructureLayerInput {
  id: string;
  title: string;
  code: string;
  skillCount: number;
}

export interface InfrastructureStack3DProps {
  layers: InfrastructureLayerInput[];
  activeLayerId: string | null;
  hoveredLayerId?: string | null;
  onSelectLayer: (id: string | null) => void;
  onHoverLayer?: (id: string | null) => void;
  ariaLabel: string;
}

export interface CreateInfrastructureStackOptions {
  container: HTMLElement;
  initialPalette: ScenePalette;
  layers: InfrastructureLayerInput[];
  getActiveLayerId: () => string | null;
  getHoveredLayerId?: () => string | null;
  onSelectLayer: (id: string | null) => void;
  onHoverLayer?: (id: string | null) => void;
  createRenderer?: () => THREE.WebGLRenderer;
}

interface StackPlate {
  id: string;
  baseY: number;
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  isSecondary: boolean;
}

const PLATE_VERT = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PLATE_FRAG = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uBase;
  uniform float uTime;
  uniform float uFocus;
  uniform float uDensity;
  uniform float uIsDark;

  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 size = vec2(3.15, 2.0);
    vec2 p = (vUv - 0.5) * size;
    float d = sdRoundedBox(p, vec2(1.48, 0.91), 0.14);

    // Anti-aliased rounded silhouette
    float shapeMask = 1.0 - smoothstep(-0.015, 0.018, d);
    if (shapeMask < 0.01) discard;

    // Crisp luminous perimeter stroke + subtle outer glow inside box bounds
    float borderLine = 1.0 - smoothstep(0.0, 0.032, abs(d));
    float innerRim = exp(-max(0.0, -d) * 5.0) * 0.42;

    // Internal blueprint grid scaled slightly by layer capability density
    vec2 gridUv = vUv * vec2(10.0 + uDensity, 6.0 + uDensity * 0.6);
    vec2 gridDist = abs(fract(gridUv) - 0.5);
    float gridX = 1.0 - smoothstep(0.0, 0.045, gridDist.x);
    float gridY = 1.0 - smoothstep(0.0, 0.045, gridDist.y);
    float grid = max(gridX, gridY) * 0.24;

    // Micro intersection nodes
    float nodeDot = 1.0 - smoothstep(0.04, 0.11, length(fract(gridUv) - 0.5));
    grid += nodeDot * 0.22;

    // Internal corner telemetry L-bracket ticks inside box bounds
    vec2 cornerCoord = abs(p) - vec2(1.28, 0.71);
    float tickH = (1.0 - smoothstep(0.0, 0.018, abs(cornerCoord.y))) *
      step(-0.09, cornerCoord.x) * step(cornerCoord.x, 0.02);
    float tickV = (1.0 - smoothstep(0.0, 0.018, abs(cornerCoord.x))) *
      step(-0.09, cornerCoord.y) * step(cornerCoord.y, 0.02);
    float cornerTick = max(tickH, tickV) * 0.58;

    // Subtle animated diagonal optical sweep
    float sweepCoord = vUv.x * 0.7 + vUv.y * 0.45 - fract(uTime * 0.12) * 1.8 + 0.35;
    float sweep = exp(-sweepCoord * sweepCoord * 28.0) * 0.22;

    vec3 accent = mix(uAccent, mix(uPrimary, uSecondary, 0.5), 0.22);
    vec3 col;
    if (uIsDark > 0.5) {
      col = mix(uBase, accent, innerRim * (0.55 + 0.45 * uFocus));
      col += accent * grid * (0.45 + 0.65 * uFocus);
      col += accent * borderLine * (0.75 + 0.85 * uFocus);
      col += accent * cornerTick * (0.65 + 0.75 * uFocus);
      col += mix(accent, vec3(1.0), 0.35) * sweep * uFocus;
    } else {
      col = mix(uBase, accent, innerRim * (0.38 + 0.32 * uFocus));
      col = mix(col, accent, clamp(grid * (0.55 + 0.70 * uFocus), 0.0, 0.82));
      col = mix(col, accent, clamp(borderLine * (0.68 + 0.32 * uFocus), 0.0, 0.96));
      col = mix(col, accent, clamp(cornerTick * (0.72 + 0.28 * uFocus), 0.0, 0.96));
      col = mix(col, accent * 0.85, clamp(sweep * uFocus * 0.65, 0.0, 0.45));
    }

    float fillAlpha = uIsDark > 0.5 ? 0.24 : 0.38;
    float strokeAlpha = max(borderLine, cornerTick) * mix(0.45, 0.98, uFocus);
    float alpha = shapeMask * max(fillAlpha * mix(0.45, 1.0, uFocus) + grid * 0.35 * uFocus, strokeAlpha);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

const CONDUIT_VERT = /* glsl */ `
  attribute float aProgress;
  varying float vProgress;

  void main() {
    vProgress = aProgress;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CONDUIT_FRAG = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uOffset;
  uniform float uActive;
  uniform float uIsDark;

  varying float vProgress;

  void main() {
    float head = fract(uTime * 0.42 + uOffset);
    float d = abs(vProgress - head);
    d = min(d, 1.0 - d);
    float pulse = exp(-d * d * 95.0);

    vec3 col = mix(uPrimary, uSecondary, vProgress);
    col = mix(col, vec3(1.0), pulse * (uIsDark > 0.5 ? 0.55 : 0.2));

    float baseAlpha = mix(uIsDark > 0.5 ? 0.16 : 0.22, uIsDark > 0.5 ? 0.42 : 0.52, uActive);
    float pulseAlpha = pulse * mix(0.55, 0.95, uActive);
    gl_FragColor = vec4(col, clamp(baseAlpha + pulseAlpha, 0.0, 1.0));
  }
`;

/**
 * Creates the GLSL 3-Tier Infrastructure Stack scene (`L1` top -> `L2` middle ->
 * `L3` bottom) with SDF rounded glass plates, vertical fiber-optic conduits,
 * and interactive hover/click elevation.
 */
export function createInfrastructureStackScene({
  container,
  initialPalette,
  layers,
  getActiveLayerId,
  getHoveredLayerId,
  onSelectLayer,
  onHoverLayer,
  createRenderer,
}: CreateInfrastructureStackOptions): Scene3DHandle {
  const width = Math.max(260, container.clientWidth || 440);
  const height = Math.max(260, container.clientHeight || 380);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  const computeCamDistScale = (w: number, h: number) => {
    const aspect = w / Math.max(1, h);
    return aspect < 1.1 ? 1.1 / Math.max(aspect, 0.72) : 1.0;
  };
  let camDistScale = computeCamDistScale(width, height);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(0.55 * camDistScale, 2.45 * camDistScale, 6.25 * camDistScale);
  camera.lookAt(0, -0.06, 0);

  const renderer = createRenderer
    ? createRenderer()
    : new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const stackGroup = new THREE.Group();
  stackGroup.rotation.y = -0.34;
  scene.add(stackGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const shaderMaterials: THREE.ShaderMaterial[] = [];

  const initialBlending = initialPalette.isDark
    ? THREE.AdditiveBlending
    : THREE.NormalBlending;
  const initialIsDark = initialPalette.isDark ? 1.0 : 0.0;

  // 1. Three Stacked GLSL SDF Plates (L1 top +0.78, L2 mid 0, L3 bottom -0.78)
  const plateGeom = new THREE.PlaneGeometry(3.15, 2.0, 1, 1);
  geometries.push(plateGeom);

  const layerYs = [0.78, 0.0, -0.78];
  const plates: StackPlate[] = [];

  layers.slice(0, 3).forEach((layer, idx) => {
    const baseY = layerYs[idx] ?? 0;
    const isSecondary = idx === 1;
    const accent = isSecondary ? initialPalette.secondary : initialPalette.primary;

    const material = new THREE.ShaderMaterial({
      vertexShader: PLATE_VERT,
      fragmentShader: PLATE_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: initialBlending,
      uniforms: {
        uAccent: { value: new THREE.Color(accent) },
        uPrimary: { value: new THREE.Color(initialPalette.primary) },
        uSecondary: { value: new THREE.Color(initialPalette.secondary) },
        uBase: {
          value: new THREE.Color(
            initialPalette.isDark ? '#071121' : '#e8f1f8'
          ),
        },
        uTime: { value: 0 },
        uFocus: { value: 1.0 },
        uDensity: { value: Math.max(2, layer.skillCount) * 0.45 },
        uIsDark: { value: initialIsDark },
      },
    });
    materials.push(material);
    shaderMaterials.push(material);

    const mesh = new THREE.Mesh(plateGeom, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, baseY, 0);
    mesh.renderOrder = 3 - idx;
    mesh.userData = { layerId: layer.id };
    stackGroup.add(mesh);

    plates.push({
      id: layer.id,
      baseY,
      mesh,
      material,
      isSecondary,
    });
  });

  // 2. Four Vertical Fiber-Optic Conduits Linking L1 <-> L2 <-> L3
  const corners: [number, number][] = [
    [-1.14, -0.64],
    [1.14, -0.64],
    [-1.14, 0.64],
    [1.14, 0.64],
  ];
  const conduitMats: THREE.ShaderMaterial[] = [];

  corners.forEach(([cx, cz], idx) => {
    const segments = 24;
    const pts: THREE.Vector3[] = [];
    const progress = new Float32Array(segments + 1);
    for (let s = 0; s <= segments; s += 1) {
      const t = s / segments;
      progress[s] = t;
      pts.push(new THREE.Vector3(cx, -0.78 + t * 1.56, cz));
    }
    const conduitGeom = new THREE.BufferGeometry().setFromPoints(pts);
    conduitGeom.setAttribute('aProgress', new THREE.BufferAttribute(progress, 1));
    geometries.push(conduitGeom);

    const conduitMat = new THREE.ShaderMaterial({
      vertexShader: CONDUIT_VERT,
      fragmentShader: CONDUIT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: initialBlending,
      uniforms: {
        uPrimary: { value: new THREE.Color(initialPalette.primary) },
        uSecondary: { value: new THREE.Color(initialPalette.secondary) },
        uTime: { value: 0 },
        uOffset: { value: idx * 0.25 },
        uActive: { value: 0.45 },
        uIsDark: { value: initialIsDark },
      },
    });
    materials.push(conduitMat);
    shaderMaterials.push(conduitMat);
    conduitMats.push(conduitMat);

    const line = new THREE.Line(conduitGeom, conduitMat);
    line.renderOrder = 1;
    stackGroup.add(line);
  });

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerParallaxX = 0;
  let pointerParallaxY = 0;

  const pickLayer = (clientX: number, clientY: number): string | null => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    pointerParallaxX = pointer.x * 0.18;
    pointerParallaxY = pointer.y * 0.12;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      plates.map((p) => p.mesh),
      false
    );
    return hits.length > 0
      ? (hits[0].object.userData.layerId as string)
      : null;
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const hitId = pickLayer(event.clientX, event.clientY);
    renderer.domElement.style.cursor = hitId ? 'pointer' : 'default';
    onHoverLayer?.(hitId);
  };

  const onPointerLeave = () => {
    pointer.set(0, 0);
    pointerParallaxX = 0;
    pointerParallaxY = 0;
    renderer.domElement.style.cursor = 'default';
    onHoverLayer?.(null);
  };

  const onClick = (event: MouseEvent) => {
    const hitId = pickLayer(event.clientX, event.clientY);
    if (hitId) {
      onSelectLayer(getActiveLayerId() === hitId ? null : hitId);
    }
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);
  renderer.domElement.addEventListener('click', onClick);

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(240, Math.floor(entry.contentRect.width));
      const h = Math.max(220, Math.floor(entry.contentRect.height));
      camDistScale = computeCamDistScale(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);
  }

  let active = true;
  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  const desiredCamPos = new THREE.Vector3(
    0.55 * camDistScale,
    2.45 * camDistScale,
    6.25 * camDistScale
  );

  const renderFrame = (dt: number) => {
    elapsed += dt;
    const selectedId = getActiveLayerId();
    const hoveredId = getHoveredLayerId?.() ?? null;
    const focusedId = hoveredId ?? selectedId;

    desiredCamPos.set(
      0.55 * camDistScale + pointerParallaxX * 0.85,
      2.45 * camDistScale + pointerParallaxY * 0.65,
      6.25 * camDistScale
    );
    camera.position.lerp(desiredCamPos, 0.07);
    camera.lookAt(0, -0.06, 0);

    stackGroup.rotation.y +=
      (-0.34 + pointerParallaxX * 0.25 + Math.sin(elapsed * 0.35) * 0.04 - stackGroup.rotation.y) *
      0.06;

    plates.forEach((plate) => {
      const isExplicitlyFocused = focusedId === plate.id;
      const isVisibleTier = focusedId === null || isExplicitlyFocused;
      const targetFocus = isExplicitlyFocused ? 1.0 : isVisibleTier ? 0.76 : 0.24;
      const targetZ = isExplicitlyFocused ? 0.16 : 0.0;
      const targetX = isExplicitlyFocused ? 0.08 : 0.0;

      plate.mesh.position.z += (targetZ - plate.mesh.position.z) * 0.1;
      plate.mesh.position.x += (targetX - plate.mesh.position.x) * 0.1;
      plate.material.uniforms.uTime.value = elapsed;
      plate.material.uniforms.uFocus.value +=
        (targetFocus - plate.material.uniforms.uFocus.value) * 0.1;
    });

    conduitMats.forEach((mat) => {
      mat.uniforms.uTime.value = elapsed;
      const targetActive = focusedId !== null ? 0.9 : 0.45;
      mat.uniforms.uActive.value +=
        (targetActive - mat.uniforms.uActive.value) * 0.08;
    });

    renderer.render(scene, camera);
  };

  renderFrame(0);

  const animate = (now: number) => {
    if (!active) return;
    rafId = window.requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    renderFrame(dt);
  };

  rafId = window.requestAnimationFrame(animate);

  return {
    setActive(nextActive: boolean) {
      if (nextActive === active) return;
      active = nextActive;
      if (active) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(animate);
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    setPalette(palette: ScenePalette) {
      const isDarkVal = palette.isDark ? 1.0 : 0.0;
      const blending = palette.isDark
        ? THREE.AdditiveBlending
        : THREE.NormalBlending;

      shaderMaterials.forEach((mat) => {
        if (mat.blending !== blending) {
          mat.blending = blending;
          mat.needsUpdate = true;
        }
        if (mat.uniforms.uPrimary) {
          (mat.uniforms.uPrimary.value as THREE.Color).set(palette.primary);
        }
        if (mat.uniforms.uSecondary) {
          (mat.uniforms.uSecondary.value as THREE.Color).set(
            palette.secondary
          );
        }
        if (mat.uniforms.uIsDark) {
          mat.uniforms.uIsDark.value = isDarkVal;
        }
      });

      plates.forEach((plate) => {
        const accent = plate.isSecondary ? palette.secondary : palette.primary;
        (plate.material.uniforms.uAccent.value as THREE.Color).set(accent);
        (plate.material.uniforms.uBase.value as THREE.Color).set(
          palette.isDark ? '#071121' : '#e8f1f8'
        );
      });
    },
    dispose() {
      active = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('click', onClick);
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

function InfrastructureStackFallback({
  layers,
  activeLayerId,
  hoveredLayerId,
}: {
  layers: InfrastructureLayerInput[];
  activeLayerId: string | null;
  hoveredLayerId?: string | null;
}) {
  const focusedId = hoveredLayerId ?? activeLayerId;
  const offsets = [34, 86, 138];

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <svg
        viewBox="0 0 280 220"
        className="h-full w-full max-w-[280px]"
        fill="none"
        aria-hidden="true"
      >
        <line
          x1="78"
          y1="52"
          x2="78"
          y2="168"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeDasharray="3 4"
          className="text-primary"
        />
        <line
          x1="202"
          y1="52"
          x2="202"
          y2="168"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeDasharray="3 4"
          className="text-secondary"
        />
        {layers.slice(0, 3).map((layer, idx) => {
          const top = offsets[idx] ?? 86;
          const isFocused = focusedId === layer.id;
          const isDimmed = focusedId !== null && !isFocused;
          const shift = isFocused ? 8 : 0;
          return (
            <g key={layer.id} opacity={isDimmed ? 0.35 : 1}>
              <polygon
                points={`${140 + shift},${top} ${228 + shift},${top + 22} ${140 + shift},${top + 44} ${52 + shift},${top + 22}`}
                fill="currentColor"
                fillOpacity={isFocused ? 0.16 : 0.06}
                stroke="currentColor"
                strokeWidth={isFocused ? 1.8 : 1.1}
                className={idx === 1 ? 'text-secondary' : 'text-primary'}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Interactive 3-Tier Infrastructure Stack 3D blueprint (`L1` top -> `L2` mid ->
 * `L3` bottom) rendered with GLSL SDF rounded glass plates and vertical conduits.
 */
export function InfrastructureStack3D({
  layers,
  activeLayerId,
  hoveredLayerId = null,
  onSelectLayer,
  onHoverLayer,
  ariaLabel,
}: InfrastructureStack3DProps) {
  const activeIdRef = React.useRef<string | null>(activeLayerId);
  const hoveredIdRef = React.useRef<string | null>(hoveredLayerId);
  const onSelectRef = React.useRef(onSelectLayer);
  const onHoverRef = React.useRef(onHoverLayer);

  React.useEffect(() => {
    activeIdRef.current = activeLayerId;
  }, [activeLayerId]);

  React.useEffect(() => {
    hoveredIdRef.current = hoveredLayerId ?? null;
  }, [hoveredLayerId]);

  React.useEffect(() => {
    onSelectRef.current = onSelectLayer;
  }, [onSelectLayer]);

  React.useEffect(() => {
    onHoverRef.current = onHoverLayer;
  }, [onHoverLayer]);

  const layerSignature = layers
    .map((l) => `${l.id}:${l.code}:${l.skillCount}`)
    .join('|');

  const mountScene = React.useCallback(
    (container: HTMLElement, initialPalette: ScenePalette): Scene3DHandle =>
      createInfrastructureStackScene({
        container,
        initialPalette,
        layers,
        getActiveLayerId: () => activeIdRef.current,
        getHoveredLayerId: () => hoveredIdRef.current,
        onSelectLayer: (id) => onSelectRef.current(id),
        onHoverLayer: (id) => onHoverRef.current?.(id),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [layerSignature]
  );

  return (
    <Scene3DCanvas
      ariaLabel={ariaLabel}
      className="h-full w-full"
      mountScene={mountScene}
      fallback={
        <InfrastructureStackFallback
          layers={layers}
          activeLayerId={activeLayerId}
          hoveredLayerId={hoveredLayerId}
        />
      }
    />
  );
}

export default InfrastructureStack3D;
