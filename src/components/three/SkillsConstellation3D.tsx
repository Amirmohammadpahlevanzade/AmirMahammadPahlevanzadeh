import * as React from 'react';
import * as THREE from 'three';
import {
  Scene3DCanvas,
  type Scene3DHandle,
} from '@/components/three/Scene3DCanvas';
import type { ScenePalette } from '@/lib/webgl';

export interface SkillsClusterInput {
  id: string;
  title: string;
  skillCount: number;
}

export interface SkillsConstellation3DProps {
  clusters: SkillsClusterInput[];
  activeClusterId: string | null;
  onSelectCluster: (id: string | null) => void;
  ariaLabel: string;
}

export interface CreateSkillsConstellationOptions {
  container: HTMLElement;
  initialPalette: ScenePalette;
  clusters: SkillsClusterInput[];
  getActiveClusterId: () => string | null;
  onSelectCluster: (id: string | null) => void;
  createRenderer?: () => THREE.WebGLRenderer;
}

interface BeaconNode {
  id: string;
  anchor: THREE.Vector3;
  beaconMesh: THREE.Mesh;
  beaconMat: THREE.ShaderMaterial;
  hitMesh: THREE.Mesh;
  isSecondary: boolean;
}

const FIELD_VERT = /* glsl */ `
  attribute vec3 aPosInfra;
  attribute vec3 aPosNet;
  attribute vec3 aPosPro;
  attribute float aSeed;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uWInfra;
  uniform float uWNet;
  uniform float uWPro;
  uniform vec2 uPointer;

  varying float vSeed;
  varying float vDepth;
  varying float vClusterMix;

  void main() {
    vSeed = aSeed;
    float wAll = max(0.0, 1.0 - (uWInfra + uWNet + uWPro));

    vec3 targetPos =
      position * wAll +
      aPosInfra * uWInfra +
      aPosNet * uWNet +
      aPosPro * uWPro;

    // Subtle organic curl drift without losing architectural silhouette
    float driftPhase = uTime * 0.85 + aSeed * 6.28318;
    targetPos.x += sin(driftPhase + targetPos.y * 1.4) * 0.032;
    targetPos.y += cos(driftPhase * 0.9 + targetPos.x * 1.1) * 0.028;
    targetPos.z += sin(driftPhase * 0.7 - targetPos.x * 0.9) * 0.03;

    // Subtle cursor parallax influence
    targetPos.x += uPointer.x * 0.08 * (0.4 + aSeed * 0.6);
    targetPos.y += uPointer.y * 0.06 * (0.4 + aSeed * 0.6);

    vec4 mvPos = modelViewMatrix * vec4(targetPos, 1.0);
    vDepth = smoothstep(-7.2, -3.4, mvPos.z);
    vClusterMix = clamp(0.5 + targetPos.x * 0.16, 0.0, 1.0);

    float size = (9.5 + 8.5 * fract(aSeed * 17.31)) * uPixelRatio;
    gl_PointSize = size / max(1.0, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FIELD_FRAG = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uIsDark;

  varying float vSeed;
  varying float vDepth;
  varying float vClusterMix;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float glow = exp(-dist * dist * 16.5);
    vec3 col = mix(uPrimary, uSecondary, fract(vSeed * 5.7 + vClusterMix * 0.45));
    float alpha = glow * (0.28 + 0.72 * vDepth) * (uIsDark > 0.5 ? 0.88 : 0.72);
    gl_FragColor = vec4(col, alpha);
  }
`;

const BEACON_VERT = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const BEACON_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uBase;
  uniform float uTime;
  uniform float uFocus;
  uniform float uIsDark;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 2.75);

    // Subtle precision latitude scanlines
    float scan = 1.0 - smoothstep(0.0, 0.055, abs(fract(vLocalPos.y * 6.5 - uTime * 0.25) - 0.5));
    vec3 accent = mix(uColor, mix(uPrimary, uSecondary, 0.5), 0.25);
    vec3 col = mix(uBase, accent, fresnel * mix(0.65, 1.0, uFocus));
    col += accent * scan * 0.22 * (0.4 + 0.6 * uFocus);

    float baseAlpha = uIsDark > 0.5 ? 0.62 : 0.32;
    float alpha = mix(baseAlpha, 0.96, fresnel) * mix(0.45, 1.0, uFocus);
    gl_FragColor = vec4(col, alpha);
  }
`;

const BRIDGE_VERT = /* glsl */ `
  attribute float aProgress;
  varying float vProgress;

  void main() {
    vProgress = aProgress;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BRIDGE_FRAG = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uOffset;
  uniform float uActive;
  uniform float uIsDark;

  varying float vProgress;

  void main() {
    float head = fract(uTime * 0.36 + uOffset);
    float d = abs(vProgress - head);
    d = min(d, 1.0 - d);
    float pulse = exp(-d * d * 95.0);

    vec3 col = mix(uPrimary, uSecondary, vProgress);
    col = mix(col, vec3(1.0), pulse * (uIsDark > 0.5 ? 0.55 : 0.2));

    float baseAlpha = mix(uIsDark > 0.5 ? 0.14 : 0.18, uIsDark > 0.5 ? 0.44 : 0.5, uActive);
    float pulseAlpha = pulse * mix(0.55, 0.95, uActive);
    gl_FragColor = vec4(col, clamp(baseAlpha + pulseAlpha, 0.0, 1.0));
  }
`;

function seededUnit(index: number, salt: number): number {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Builds the GPU-morphed 2,400-particle GLSL topology field, 3 volumetric
 * Fresnel shader beacons, and pulsing GLSL fiber bridges.
 */
export function createSkillsConstellationScene({
  container,
  initialPalette,
  clusters,
  getActiveClusterId,
  onSelectCluster,
  createRenderer,
}: CreateSkillsConstellationOptions): Scene3DHandle {
  const width = Math.max(300, container.clientWidth || 720);
  const height = Math.max(180, container.clientHeight || 240);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0.72, 6.2);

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

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const shaderMaterials: THREE.ShaderMaterial[] = [];

  const anchors = [
    new THREE.Vector3(-2.35, -0.1, 0.12),
    new THREE.Vector3(0, 0.36, -0.26),
    new THREE.Vector3(2.35, -0.1, 0.12),
  ];

  // 1. 2,400-Particle GPU-Morphed GLSL Topology Field
  const particleCount = 2400;
  const posAll = new Float32Array(particleCount * 3);
  const posInfra = new Float32Array(particleCount * 3);
  const posNet = new Float32Array(particleCount * 3);
  const posPro = new Float32Array(particleCount * 3);
  const seeds = new Float32Array(particleCount);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < particleCount; i += 1) {
    const seed = (i % 997) / 997;
    seeds[i] = seed;
    const u1 = seededUnit(i, 1);
    const u2 = seededUnit(i, 2);
    const u3 = seededUnit(i, 3);

    // Formation 0 (All): 3 orbital micro-clouds + interconnecting filaments
    const clusterIdx = i % 3;
    const hub = anchors[clusterIdx];
    const thetaAll = i * goldenAngle;
    const phiAll = Math.acos(1 - 2 * u1);
    const rAll = 0.56 + 0.58 * Math.pow(u2, 0.65);
    posAll[i * 3] = hub.x + Math.sin(phiAll) * Math.cos(thetaAll) * rAll;
    posAll[i * 3 + 1] =
      hub.y + Math.cos(phiAll) * rAll * 0.62 + (u3 - 0.5) * 0.12;
    posAll[i * 3 + 2] = hub.z + Math.sin(phiAll) * Math.sin(thetaAll) * rAll;

    // Formation 1 (Infrastructure): 4 stacked isometric rack strata planes
    const layer = i % 4;
    const layerY = (layer - 1.5) * 0.42;
    const gx = (u1 - 0.5) * 3.8;
    const gz = (u2 - 0.5) * 1.9;
    posInfra[i * 3] = gx * 0.92 + gz * 0.25;
    posInfra[i * 3 + 1] = layerY + (u3 - 0.5) * 0.04;
    posInfra[i * 3 + 2] = gz * 0.88 - gx * 0.14;

    // Formation 2 (Networking): Converging hyperbolic routing wave streams
    const stream = i % 6;
    const tNet = u1 * 2 - 1;
    const streamAngle = (stream / 6) * Math.PI;
    const pinch = 0.26 + Math.pow(Math.abs(tNet), 1.45) * 0.95;
    posNet[i * 3] = tNet * 3.1;
    posNet[i * 3 + 1] =
      Math.sin(tNet * 3.0 + streamAngle) * pinch * 0.72 + (u2 - 0.5) * 0.08;
    posNet[i * 3 + 2] =
      Math.cos(tNet * 3.0 + streamAngle) * pinch * 0.72 + (u3 - 0.5) * 0.08;

    // Formation 3 (Professional): Balanced harmonic Fibonacci lattice
    const yPro = 1 - (i / (particleCount - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - yPro * yPro));
    const thetaPro = goldenAngle * i;
    const rPro = 1.32 + (u1 - 0.5) * 0.12;
    posPro[i * 3] = Math.cos(thetaPro) * radiusAtY * rPro * 1.45;
    posPro[i * 3 + 1] = yPro * rPro * 0.85;
    posPro[i * 3 + 2] = Math.sin(thetaPro) * radiusAtY * rPro;
  }

  const fieldGeom = new THREE.BufferGeometry();
  fieldGeom.setAttribute('position', new THREE.BufferAttribute(posAll, 3));
  fieldGeom.setAttribute('aPosInfra', new THREE.BufferAttribute(posInfra, 3));
  fieldGeom.setAttribute('aPosNet', new THREE.BufferAttribute(posNet, 3));
  fieldGeom.setAttribute('aPosPro', new THREE.BufferAttribute(posPro, 3));
  fieldGeom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometries.push(fieldGeom);

  const initialBlending = initialPalette.isDark
    ? THREE.AdditiveBlending
    : THREE.NormalBlending;

  const fieldMat = new THREE.ShaderMaterial({
    vertexShader: FIELD_VERT,
    fragmentShader: FIELD_FRAG,
    transparent: true,
    depthWrite: false,
    blending: initialBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uWInfra: { value: 0 },
      uWNet: { value: 0 },
      uWPro: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPrimary: { value: new THREE.Color(initialPalette.primary) },
      uSecondary: { value: new THREE.Color(initialPalette.secondary) },
      uIsDark: { value: initialPalette.isDark ? 1.0 : 0.0 },
    },
  });
  materials.push(fieldMat);
  shaderMaterials.push(fieldMat);
  rootGroup.add(new THREE.Points(fieldGeom, fieldMat));

  // 2. Three Volumetric GLSL Fresnel Beacons + Raycast Hit Spheres
  const beaconGeom = new THREE.SphereGeometry(0.42, 40, 40);
  const hitGeom = new THREE.SphereGeometry(0.68, 14, 14);
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  geometries.push(beaconGeom, hitGeom);
  materials.push(hitMat);

  const beacons: BeaconNode[] = [];
  clusters.slice(0, 3).forEach((cluster, idx) => {
    const anchor = anchors[idx] ?? new THREE.Vector3(0, 0, 0);
    const isSecondary = idx === 1;
    const beaconColor = isSecondary
      ? initialPalette.secondary
      : initialPalette.primary;

    const beaconMat = new THREE.ShaderMaterial({
      vertexShader: BEACON_VERT,
      fragmentShader: BEACON_FRAG,
      transparent: true,
      depthWrite: false,
      blending: initialBlending,
      uniforms: {
        uColor: { value: new THREE.Color(beaconColor) },
        uPrimary: { value: new THREE.Color(initialPalette.primary) },
        uSecondary: { value: new THREE.Color(initialPalette.secondary) },
        uBase: {
          value: new THREE.Color(
            initialPalette.isDark ? '#050b17' : '#e4eef6'
          ),
        },
        uTime: { value: 0 },
        uFocus: { value: 1.0 },
        uIsDark: { value: initialPalette.isDark ? 1.0 : 0.0 },
      },
    });
    materials.push(beaconMat);
    shaderMaterials.push(beaconMat);

    const beaconMesh = new THREE.Mesh(beaconGeom, beaconMat);
    beaconMesh.position.copy(anchor);
    rootGroup.add(beaconMesh);

    const hitMesh = new THREE.Mesh(hitGeom, hitMat);
    hitMesh.position.copy(anchor);
    hitMesh.userData = { clusterId: cluster.id };
    rootGroup.add(hitMesh);

    beacons.push({
      id: cluster.id,
      anchor,
      beaconMesh,
      beaconMat,
      hitMesh,
      isSecondary,
    });
  });

  // 3. GLSL Fiber-Optic Bridges Connecting the 3 Beacons
  const bridgeMats: THREE.ShaderMaterial[] = [];
  for (let i = 0; i < beacons.length; i += 1) {
    const next = beacons[(i + 1) % beacons.length];
    if (!next || next === beacons[i]) continue;

    const mid = beacons[i].anchor
      .clone()
      .add(next.anchor)
      .multiplyScalar(0.5);
    mid.y += i === 1 ? -0.32 : 0.42;

    const curve = new THREE.QuadraticBezierCurve3(
      beacons[i].anchor,
      mid,
      next.anchor
    );
    const segments = 48;
    const curvePoints = curve.getPoints(segments);
    const progress = new Float32Array(segments + 1);
    for (let s = 0; s <= segments; s += 1) {
      progress[s] = s / segments;
    }

    const bridgeGeom = new THREE.BufferGeometry().setFromPoints(curvePoints);
    bridgeGeom.setAttribute('aProgress', new THREE.BufferAttribute(progress, 1));
    geometries.push(bridgeGeom);

    const bridgeMat = new THREE.ShaderMaterial({
      vertexShader: BRIDGE_VERT,
      fragmentShader: BRIDGE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: initialBlending,
      uniforms: {
        uPrimary: { value: new THREE.Color(initialPalette.primary) },
        uSecondary: { value: new THREE.Color(initialPalette.secondary) },
        uTime: { value: 0 },
        uOffset: { value: i * 0.33 },
        uActive: { value: 0.4 },
        uIsDark: { value: initialPalette.isDark ? 1.0 : 0.0 },
      },
    });
    materials.push(bridgeMat);
    shaderMaterials.push(bridgeMat);
    bridgeMats.push(bridgeMat);

    rootGroup.add(new THREE.Line(bridgeGeom, bridgeMat));
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerHoverX = 0;
  let pointerHoverY = 0;

  const onPointerMove = (event: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    pointerHoverX = pointer.x * 0.2;
    pointerHoverY = pointer.y * 0.1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      beacons.map((b) => b.hitMesh),
      false
    );
    renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
  };

  const onClick = (event: MouseEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      beacons.map((b) => b.hitMesh),
      false
    );
    if (hits.length > 0) {
      const clickedId = hits[0].object.userData.clusterId as string;
      onSelectCluster(getActiveClusterId() === clickedId ? null : clickedId);
    }
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('click', onClick);

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(260, Math.floor(entry.contentRect.width));
      const h = Math.max(180, Math.floor(entry.contentRect.height));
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
  const desiredCameraPos = new THREE.Vector3(0, 0.72, 6.2);
  const lookTarget = new THREE.Vector3(0, 0.05, 0);
  const desiredLookTarget = new THREE.Vector3(0, 0.05, 0);
  const tmpScale = new THREE.Vector3();

  const renderFrame = (dt: number) => {
    elapsed += dt;
    const focusedId = getActiveClusterId();
    const focusedIndex = beacons.findIndex((b) => b.id === focusedId);
    const focusedBeacon = focusedIndex >= 0 ? beacons[focusedIndex] : null;

    // Smoothly damp GPU morph weights between formations
    const targetInfra = focusedIndex === 0 ? 1.0 : 0.0;
    const targetNet = focusedIndex === 1 ? 1.0 : 0.0;
    const targetPro = focusedIndex === 2 ? 1.0 : 0.0;

    fieldMat.uniforms.uTime.value = elapsed;
    fieldMat.uniforms.uWInfra.value +=
      (targetInfra - fieldMat.uniforms.uWInfra.value) * 0.07;
    fieldMat.uniforms.uWNet.value +=
      (targetNet - fieldMat.uniforms.uWNet.value) * 0.07;
    fieldMat.uniforms.uWPro.value +=
      (targetPro - fieldMat.uniforms.uWPro.value) * 0.07;
    (fieldMat.uniforms.uPointer.value as THREE.Vector2).lerp(
      pointer,
      0.08
    );

    if (focusedBeacon) {
      desiredCameraPos.set(
        focusedBeacon.anchor.x * 0.16 + pointerHoverX,
        focusedBeacon.anchor.y + 0.56 + pointerHoverY,
        5.65
      );
      desiredLookTarget.set(
        focusedBeacon.anchor.x * 0.14,
        focusedBeacon.anchor.y * 0.45,
        0
      );
    } else {
      desiredCameraPos.set(pointerHoverX * 1.6, 0.72 + pointerHoverY, 6.2);
      desiredLookTarget.set(0, 0.05, 0);
    }

    camera.position.lerp(desiredCameraPos, 0.06);
    lookTarget.lerp(desiredLookTarget, 0.08);
    camera.lookAt(lookTarget);

    beacons.forEach((beacon) => {
      const isFocused = focusedId === null || focusedId === beacon.id;
      const targetScale =
        focusedId === beacon.id ? 1.18 : isFocused ? 0.94 : 0.62;
      const targetFocus =
        focusedId === beacon.id ? 1.0 : isFocused ? 0.72 : 0.25;

      beacon.beaconMesh.scale.lerp(
        tmpScale.set(targetScale, targetScale, targetScale),
        0.09
      );
      beacon.beaconMat.uniforms.uTime.value = elapsed;
      beacon.beaconMat.uniforms.uFocus.value +=
        (targetFocus - beacon.beaconMat.uniforms.uFocus.value) * 0.09;
    });

    bridgeMats.forEach((mat) => {
      mat.uniforms.uTime.value = elapsed;
      const targetActive = focusedId !== null ? 0.85 : 0.4;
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

      beacons.forEach((beacon) => {
        const c = beacon.isSecondary ? palette.secondary : palette.primary;
        (beacon.beaconMat.uniforms.uColor.value as THREE.Color).set(c);
        (beacon.beaconMat.uniforms.uBase.value as THREE.Color).set(
          palette.isDark ? '#050b17' : '#e4eef6'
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
      renderer.domElement.removeEventListener('click', onClick);
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

function ConstellationFallback({
  clusters,
  activeClusterId,
}: {
  clusters: SkillsClusterInput[];
  activeClusterId: string | null;
}) {
  const coords = [
    { x: 95, y: 120 },
    { x: 240, y: 58 },
    { x: 385, y: 120 },
  ];

  return (
    <div className="flex h-full w-full items-center justify-center px-4 py-3">
      <svg
        viewBox="0 0 480 180"
        className="h-full w-full max-w-[480px]"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 95 120 Q 168 62 240 58 Q 312 62 385 120 Q 240 156 95 120 Z"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeDasharray="4 6"
          className="text-primary"
        />
        {clusters.slice(0, 3).map((cluster, idx) => {
          const pt = coords[idx] ?? { x: 240, y: 90 };
          const isActive =
            activeClusterId === null || activeClusterId === cluster.id;
          return (
            <g key={cluster.id} opacity={isActive ? 1 : 0.4}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="26"
                stroke="currentColor"
                strokeOpacity="0.32"
                className={idx === 1 ? 'text-secondary' : 'text-primary'}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r="8"
                fill="currentColor"
                fillOpacity="0.25"
                stroke="currentColor"
                strokeWidth="1.4"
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
 * GPU-morphed GLSL particle topology field and volumetric Fresnel shader beacons
 * representing Core Capabilities clusters with interactive click focus.
 */
export function SkillsConstellation3D({
  clusters,
  activeClusterId,
  onSelectCluster,
  ariaLabel,
}: SkillsConstellation3DProps) {
  const activeIdRef = React.useRef<string | null>(activeClusterId);
  const onSelectRef = React.useRef(onSelectCluster);

  React.useEffect(() => {
    activeIdRef.current = activeClusterId;
  }, [activeClusterId]);

  React.useEffect(() => {
    onSelectRef.current = onSelectCluster;
  }, [onSelectCluster]);

  const clusterSignature = clusters
    .map((c) => `${c.id}:${c.skillCount}`)
    .join('|');

  const mountScene = React.useCallback(
    (container: HTMLElement, initialPalette: ScenePalette): Scene3DHandle =>
      createSkillsConstellationScene({
        container,
        initialPalette,
        clusters,
        getActiveClusterId: () => activeIdRef.current,
        onSelectCluster: (id) => onSelectRef.current(id),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clusterSignature]
  );

  return (
    <Scene3DCanvas
      ariaLabel={ariaLabel}
      className="h-full w-full"
      mountScene={mountScene}
      fallback={
        <ConstellationFallback
          clusters={clusters}
          activeClusterId={activeClusterId}
        />
      }
    />
  );
}

export default SkillsConstellation3D;
