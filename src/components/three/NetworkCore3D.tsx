import * as React from 'react';
import * as THREE from 'three';
import {
  Scene3DCanvas,
  type Scene3DHandle,
} from '@/components/three/Scene3DCanvas';
import type { ScenePalette } from '@/lib/webgl';

export interface NetworkCore3DProps {
  focusAreas: string[];
  activeIndex: number | null;
  onSelectIndex?: (index: number | null) => void;
  ariaLabel: string;
}

export interface CreateNetworkCoreOptions {
  container: HTMLElement;
  initialPalette: ScenePalette;
  nodeCount: number;
  getActiveIndex: () => number | null;
  onSelectIndex?: (index: number | null) => void;
  createRenderer?: () => THREE.WebGLRenderer;
}

interface AnchorNode {
  dir: THREE.Vector3;
  pos: THREE.Vector3;
  reticleMesh: THREE.Mesh;
  reticleMat: THREE.MeshBasicMaterial;
  hitMesh: THREE.Mesh;
  arcMat: THREE.ShaderMaterial;
}

const GLOBE_VERT = /* glsl */ `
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

const GLOBE_FRAG = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uBase;
  uniform float uIsDark;
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 3.1);

    // Cursor-reactive rim spotlight on the globe surface
    vec3 pointerDir = normalize(vec3(uPointer.x * 0.85, uPointer.y * 0.85, 1.0));
    float cursorSpec = pow(max(0.0, dot(N, pointerDir)), 6.0) * 0.35;

    // Subtle architectural latitude / longitude hairlines
    vec3 p = normalize(vLocalPos);
    float lat = abs(fract(p.y * 5.0) - 0.5);
    float lonAngle = atan(p.z, p.x) / 3.14159265;
    float lon = abs(fract(lonAngle * 6.0) - 0.5);
    float gridLat = 1.0 - smoothstep(0.0, 0.035, lat);
    float gridLon = 1.0 - smoothstep(0.0, 0.035, lon);
    float grid = max(gridLat, gridLon) * (0.14 + 0.12 * fresnel + cursorSpec * 0.3);

    vec3 rimColor = mix(uSecondary, uPrimary, 0.55 + 0.45 * sin(uTime * 0.6 + p.y * 2.0));
    float rimStrength = uIsDark > 0.5 ? 0.88 : 0.62;
    vec3 col = mix(uBase, rimColor, fresnel * rimStrength);
    col += uPrimary * grid * (uIsDark > 0.5 ? 0.55 : 0.35);
    col += uPrimary * cursorSpec * (uIsDark > 0.5 ? 0.65 : 0.35);

    float alpha = mix(uIsDark > 0.5 ? 0.88 : 0.42, 0.96, fresnel);
    gl_FragColor = vec4(col, alpha);
  }
`;

const HALO_VERT = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const HALO_FRAG = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uIsDark;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    float ndv = clamp(-dot(N, V), 0.0, 1.0);
    float rim = pow(ndv, 3.0);
    vec3 col = mix(uSecondary, uPrimary, 0.6);
    float alpha = rim * (uIsDark > 0.5 ? 0.52 : 0.22);
    gl_FragColor = vec4(col, alpha);
  }
`;

const PARTICLES_VERT = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uFocusDir;
  uniform float uHasFocus;

  varying float vFocusWeight;
  varying float vDepthAlpha;
  varying float vSeed;

  void main() {
    vSeed = aSeed;
    vec3 n = normalize(position);

    float wave = sin(n.x * 5.0 + uTime * 1.15) * cos(n.z * 5.0 - uTime * 0.9) * 0.025;
    float focusDot = max(0.0, dot(n, normalize(uFocusDir)));
    vFocusWeight = uHasFocus > 0.5 ? pow(focusDot, 5.0) : 0.0;

    vec3 displaced = position + n * (wave + vFocusWeight * 0.05);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vec3 viewNormal = normalize(normalMatrix * n);
    vDepthAlpha = smoothstep(-0.08, 0.48, viewNormal.z);

    float baseSize = 10.5 + 5.5 * fract(aSeed * 13.37);
    gl_PointSize = (baseSize + vFocusWeight * 6.0) * uPixelRatio / max(1.0, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLES_FRAG = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uIsDark;

  varying float vFocusWeight;
  varying float vDepthAlpha;
  varying float vSeed;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float glow = exp(-dist * dist * 16.0);
    vec3 baseCol = mix(uSecondary, uPrimary, fract(vSeed * 7.13));
    vec3 col = mix(baseCol, vec3(1.0), vFocusWeight * (uIsDark > 0.5 ? 0.55 : 0.15));

    float opacity = glow * (0.28 + 0.72 * vDepthAlpha) * (uIsDark > 0.5 ? 0.92 : 0.78);
    gl_FragColor = vec4(col, opacity);
  }
`;

const ARC_VERT = /* glsl */ `
  attribute float aProgress;
  varying float vProgress;

  void main() {
    vProgress = aProgress;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ARC_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uOffset;
  uniform float uActive;
  uniform float uIsDark;

  varying float vProgress;

  void main() {
    float head = fract(uTime * 0.34 + uOffset);
    float d = abs(vProgress - head);
    d = min(d, 1.0 - d);
    float pulse = exp(-d * d * 120.0);

    float baseAlpha = mix(uIsDark > 0.5 ? 0.16 : 0.2, uIsDark > 0.5 ? 0.52 : 0.58, uActive);
    float pulseAlpha = pulse * mix(0.65, 1.0, uActive);
    vec3 col = mix(uColor, vec3(1.0), pulse * (uIsDark > 0.5 ? 0.65 : 0.25));

    gl_FragColor = vec4(col, clamp(baseAlpha + pulseAlpha, 0.0, 1.0));
  }
`;

function buildGreatCirclePoints(
  from: THREE.Vector3,
  to: THREE.Vector3,
  altitude: number,
  segments = 56
): { points: THREE.Vector3[]; progress: Float32Array } {
  const points: THREE.Vector3[] = [];
  const progress = new Float32Array(segments + 1);
  const a = from.clone().normalize();
  const b = to.clone().normalize();

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    progress[i] = t;
    const dir = new THREE.Vector3().lerpVectors(a, b, t).normalize();
    const arcLift = Math.sin(t * Math.PI) * altitude;
    points.push(dir.multiplyScalar(1.43 + arcLift));
  }

  return { points, progress };
}

/**
 * Creates a GLSL shader-powered volumetric Fiber-Optic Obsidian Globe scene.
 */
export function createNetworkCoreScene({
  container,
  initialPalette,
  nodeCount,
  getActiveIndex,
  onSelectIndex,
  createRenderer,
}: CreateNetworkCoreOptions): Scene3DHandle {
  const width = Math.max(240, container.clientWidth || 360);
  const height = Math.max(220, container.clientHeight || 280);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(0, 0.22, 6.05);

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
  renderer.domElement.style.cursor = 'grab';
  container.appendChild(renderer.domElement);

  const rootGroup = new THREE.Group();
  rootGroup.rotation.x = 0.2;
  scene.add(rootGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // 1. Obsidian Core Globe with GLSL Fresnel Rim Lighting
  const globeGeom = new THREE.SphereGeometry(1.36, 56, 56);
  geometries.push(globeGeom);

  const globeMat = new THREE.ShaderMaterial({
    vertexShader: GLOBE_VERT,
    fragmentShader: GLOBE_FRAG,
    transparent: true,
    depthWrite: initialPalette.isDark,
    uniforms: {
      uPrimary: { value: new THREE.Color(initialPalette.primary) },
      uSecondary: { value: new THREE.Color(initialPalette.secondary) },
      uBase: {
        value: new THREE.Color(
          initialPalette.isDark ? '#050a16' : '#e2edf5'
        ),
      },
      uIsDark: { value: initialPalette.isDark ? 1.0 : 0.0 },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    },
  });
  materials.push(globeMat);
  const globeMesh = new THREE.Mesh(globeGeom, globeMat);
  globeMesh.renderOrder = 2;
  rootGroup.add(globeMesh);

  // 1b. Outer BackSide Atmospheric Fresnel Halo
  const haloGeom = new THREE.SphereGeometry(1.54, 48, 48);
  geometries.push(haloGeom);
  const haloMat = new THREE.ShaderMaterial({
    vertexShader: HALO_VERT,
    fragmentShader: HALO_FRAG,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: initialPalette.isDark
      ? THREE.AdditiveBlending
      : THREE.NormalBlending,
    uniforms: {
      uPrimary: { value: new THREE.Color(initialPalette.primary) },
      uSecondary: { value: new THREE.Color(initialPalette.secondary) },
      uIsDark: { value: initialPalette.isDark ? 1.0 : 0.0 },
    },
  });
  materials.push(haloMat);
  const haloMesh = new THREE.Mesh(haloGeom, haloMat);
  haloMesh.renderOrder = 1;
  rootGroup.add(haloMesh);

  // 2. 3,200-Particle Fibonacci Lattice Shell
  const particleCount = 3200;
  const positions = new Float32Array(particleCount * 3);
  const seeds = new Float32Array(particleCount);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < particleCount; i += 1) {
    const y = 1 - (i / (particleCount - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const r = 1.42;
    positions[i * 3] = Math.cos(theta) * radiusAtY * r;
    positions[i * 3 + 1] = y * r;
    positions[i * 3 + 2] = Math.sin(theta) * radiusAtY * r;
    seeds[i] = (i % 997) / 997;
  }

  const particlesGeom = new THREE.BufferGeometry();
  particlesGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particlesGeom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometries.push(particlesGeom);

  const particlesMat = new THREE.ShaderMaterial({
    vertexShader: PARTICLES_VERT,
    fragmentShader: PARTICLES_FRAG,
    transparent: true,
    depthWrite: false,
    blending: initialPalette.isDark
      ? THREE.AdditiveBlending
      : THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uFocusDir: { value: new THREE.Vector3(0, 0, 1) },
      uHasFocus: { value: 0 },
      uPrimary: { value: new THREE.Color(initialPalette.primary) },
      uSecondary: { value: new THREE.Color(initialPalette.secondary) },
      uIsDark: { value: initialPalette.isDark ? 1.0 : 0.0 },
    },
  });
  materials.push(particlesMat);
  const particlesPoints = new THREE.Points(particlesGeom, particlesMat);
  particlesPoints.renderOrder = 3;
  rootGroup.add(particlesPoints);

  // 3. Surface Focus Reticles + Geodesic Fiber-Optic Pulse Arcs
  const reticleGeom = new THREE.RingGeometry(0.048, 0.068, 32);
  const hitGeom = new THREE.SphereGeometry(0.18, 12, 12);
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  geometries.push(reticleGeom, hitGeom);
  materials.push(hitMat);

  const count = Math.max(3, nodeCount);
  const anchorDirs: THREE.Vector3[] = [];
  for (let i = 0; i < count; i += 1) {
    const phi = ((i % 2 === 0 ? 0.36 : -0.32) + (i - count / 2) * 0.14);
    const theta = (i / count) * Math.PI * 2;
    anchorDirs.push(
      new THREE.Vector3(
        Math.cos(phi) * Math.cos(theta),
        Math.sin(phi),
        Math.cos(phi) * Math.sin(theta)
      ).normalize()
    );
  }

  const anchors: AnchorNode[] = [];
  const zAxis = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i < count; i += 1) {
    const dir = anchorDirs[i];
    const nextDir = anchorDirs[(i + 2) % count];
    const pos = dir.clone().multiplyScalar(1.44);

    const reticleMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? initialPalette.primary : initialPalette.secondary,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    });
    materials.push(reticleMat);

    const reticleMesh = new THREE.Mesh(reticleGeom, reticleMat);
    reticleMesh.position.copy(pos);
    reticleMesh.quaternion.setFromUnitVectors(zAxis, dir);
    reticleMesh.renderOrder = 4;
    rootGroup.add(reticleMesh);

    const hitMesh = new THREE.Mesh(hitGeom, hitMat);
    hitMesh.position.copy(pos);
    hitMesh.userData = { index: i };
    rootGroup.add(hitMesh);

    const { points, progress } = buildGreatCirclePoints(
      dir,
      nextDir,
      0.2 + (i % 3) * 0.06
    );
    const arcGeom = new THREE.BufferGeometry().setFromPoints(points);
    arcGeom.setAttribute('aProgress', new THREE.BufferAttribute(progress, 1));
    geometries.push(arcGeom);

    const arcMat = new THREE.ShaderMaterial({
      vertexShader: ARC_VERT,
      fragmentShader: ARC_FRAG,
      transparent: true,
      depthWrite: false,
      blending: initialPalette.isDark
        ? THREE.AdditiveBlending
        : THREE.NormalBlending,
      uniforms: {
        uColor: {
          value: new THREE.Color(
            i % 2 === 0 ? initialPalette.primary : initialPalette.secondary
          ),
        },
        uTime: { value: 0 },
        uOffset: { value: i / count },
        uActive: { value: 0 },
        uIsDark: { value: initialPalette.isDark ? 1.0 : 0.0 },
      },
    });
    materials.push(arcMat);
    const arcLine = new THREE.Line(arcGeom, arcMat);
    arcLine.renderOrder = 4;
    rootGroup.add(arcLine);

    anchors.push({
      dir,
      pos,
      reticleMesh,
      reticleMat,
      hitMesh,
      arcMat,
    });
  }

  // Subtle Outer Equatorial Gyro Hairline
  const gyroGeom = new THREE.TorusGeometry(1.66, 0.0045, 6, 128);
  const gyroMat = new THREE.MeshBasicMaterial({
    color: initialPalette.primary,
    transparent: true,
    opacity: initialPalette.isDark ? 0.22 : 0.26,
  });
  geometries.push(gyroGeom);
  materials.push(gyroMat);
  const gyroRing = new THREE.Mesh(gyroGeom, gyroMat);
  gyroRing.rotation.x = Math.PI / 2.2;
  gyroRing.rotation.y = 0.3;
  gyroRing.renderOrder = 4;
  rootGroup.add(gyroRing);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let targetRotY = -0.5;
  let targetRotX = 0.18;
  let currentPalette = initialPalette;

  const onPointerDown = (event: PointerEvent) => {
    isDragging = true;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    renderer.domElement.style.cursor = 'grabbing';
  };

  const onPointerMove = (event: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }

    if (isDragging) {
      const dx = event.clientX - dragStartX;
      const dy = event.clientY - dragStartY;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      targetRotY += dx * 0.008;
      targetRotX = Math.max(-0.55, Math.min(0.55, targetRotX + dy * 0.006));
      return;
    }

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      anchors.map((a) => a.hitMesh),
      false
    );
    renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  };

  const onClick = (event: MouseEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      anchors.map((a) => a.hitMesh),
      false
    );
    if (hits.length > 0) {
      const idx = hits[0].object.userData.index as number;
      onSelectIndex?.(getActiveIndex() === idx ? null : idx);
    }
  };

  const onPointerUp = () => {
    isDragging = false;
    renderer.domElement.style.cursor = 'grab';
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('click', onClick);
  window.addEventListener('pointerup', onPointerUp);

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(220, Math.floor(entry.contentRect.width));
      const h = Math.max(200, Math.floor(entry.contentRect.height));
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

  const renderFrame = (dt: number) => {
    elapsed += dt;
    if (!isDragging) {
      targetRotY += dt * 0.14;
    }

    rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.06;
    rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.06;
    gyroRing.rotation.z += dt * 0.12;

    globeMat.uniforms.uTime.value = elapsed;
    (globeMat.uniforms.uPointer.value as THREE.Vector2).lerp(pointer, 0.08);
    particlesMat.uniforms.uTime.value = elapsed;

    const activeIdx = getActiveIndex();
    if (activeIdx !== null && anchors[activeIdx]) {
      (particlesMat.uniforms.uFocusDir.value as THREE.Vector3).copy(
        anchors[activeIdx].dir
      );
      particlesMat.uniforms.uHasFocus.value = 1.0;
    } else {
      particlesMat.uniforms.uHasFocus.value = 0.0;
    }

    anchors.forEach((anchor, i) => {
      const isFocused = activeIdx === i;
      const targetScale = isFocused ? 1.85 : 1.0;
      anchor.reticleMesh.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.12
      );
      anchor.reticleMat.opacity = isFocused ? 1.0 : 0.48;
      anchor.reticleMat.color.set(
        isFocused
          ? currentPalette.primary
          : i % 2 === 0
            ? currentPalette.primary
            : currentPalette.secondary
      );
      anchor.arcMat.uniforms.uTime.value = elapsed;
      anchor.arcMat.uniforms.uActive.value +=
        ((isFocused ? 1.0 : 0.0) - anchor.arcMat.uniforms.uActive.value) * 0.1;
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
      currentPalette = palette;
      const isDarkVal = palette.isDark ? 1.0 : 0.0;
      const blending = palette.isDark
        ? THREE.AdditiveBlending
        : THREE.NormalBlending;

      (globeMat.uniforms.uPrimary.value as THREE.Color).set(palette.primary);
      (globeMat.uniforms.uSecondary.value as THREE.Color).set(palette.secondary);
      (globeMat.uniforms.uBase.value as THREE.Color).set(
        palette.isDark ? '#050a16' : '#e2edf5'
      );
      globeMat.uniforms.uIsDark.value = isDarkVal;
      if (globeMat.depthWrite !== palette.isDark) {
        globeMat.depthWrite = palette.isDark;
        globeMat.needsUpdate = true;
      }

      (haloMat.uniforms.uPrimary.value as THREE.Color).set(palette.primary);
      (haloMat.uniforms.uSecondary.value as THREE.Color).set(palette.secondary);
      haloMat.uniforms.uIsDark.value = isDarkVal;
      if (haloMat.blending !== blending) {
        haloMat.blending = blending;
        haloMat.needsUpdate = true;
      }

      (particlesMat.uniforms.uPrimary.value as THREE.Color).set(palette.primary);
      (particlesMat.uniforms.uSecondary.value as THREE.Color).set(
        palette.secondary
      );
      particlesMat.uniforms.uIsDark.value = isDarkVal;
      if (particlesMat.blending !== blending) {
        particlesMat.blending = blending;
        particlesMat.needsUpdate = true;
      }

      gyroMat.color.set(palette.primary);
      gyroMat.opacity = palette.isDark ? 0.22 : 0.26;

      anchors.forEach((anchor, i) => {
        const c = i % 2 === 0 ? palette.primary : palette.secondary;
        (anchor.arcMat.uniforms.uColor.value as THREE.Color).set(c);
        anchor.arcMat.uniforms.uIsDark.value = isDarkVal;
        if (anchor.arcMat.blending !== blending) {
          anchor.arcMat.blending = blending;
          anchor.arcMat.needsUpdate = true;
        }
      });
    },
    dispose() {
      active = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      window.removeEventListener('pointerup', onPointerUp);
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

function NetworkCoreFallback({
  focusAreas,
  activeIndex,
}: {
  focusAreas: string[];
  activeIndex: number | null;
}) {
  const count = Math.max(1, focusAreas.length);
  const cx = 160;
  const cy = 120;
  const rx = 86;
  const ry = 60;

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <svg
        viewBox="0 0 320 240"
        className="h-full w-full max-w-[320px]"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx={cx}
          cy={cy}
          r="76"
          stroke="currentColor"
          strokeOpacity="0.22"
          className="text-primary"
        />
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeDasharray="3 5"
          className="text-secondary"
        />
        <ellipse
          cx={cx}
          cy={cy}
          rx="36"
          ry="76"
          stroke="currentColor"
          strokeOpacity="0.14"
          className="text-primary"
        />
        {focusAreas.map((_, idx) => {
          const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
          const nx = cx + Math.cos(angle) * 76;
          const ny = cy + Math.sin(angle) * 76;
          const isActive = activeIndex === idx;
          return (
            <g key={idx}>
              <path
                d={`M ${cx} ${cy} Q ${(cx + nx) / 2} ${cy - 28} ${nx} ${ny}`}
                stroke="currentColor"
                strokeOpacity={isActive ? 0.85 : 0.2}
                strokeWidth={isActive ? 1.4 : 0.8}
                className={isActive ? 'text-primary' : 'text-muted-foreground'}
              />
              <circle
                cx={nx}
                cy={ny}
                r={isActive ? 4.5 : 2.8}
                stroke="currentColor"
                strokeWidth="1.2"
                className={isActive ? 'text-primary' : 'text-secondary'}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Volumetric GLSL Fiber-Optic Obsidian Globe with 3,200+ Fibonacci lattice
 * particles, Fresnel atmospheric rim lighting, and pulsing great-circle arcs.
 */
export function NetworkCore3D({
  focusAreas,
  activeIndex,
  onSelectIndex,
  ariaLabel,
}: NetworkCore3DProps) {
  const activeIndexRef = React.useRef<number | null>(activeIndex);
  const onSelectRef = React.useRef(onSelectIndex);

  React.useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  React.useEffect(() => {
    onSelectRef.current = onSelectIndex;
  }, [onSelectIndex]);

  const nodeCount = Math.max(3, focusAreas.length);

  const mountScene = React.useCallback(
    (container: HTMLElement, initialPalette: ScenePalette): Scene3DHandle =>
      createNetworkCoreScene({
        container,
        initialPalette,
        nodeCount,
        getActiveIndex: () => activeIndexRef.current,
        onSelectIndex: (idx) => onSelectRef.current?.(idx),
      }),
    [nodeCount]
  );

  return (
    <Scene3DCanvas
      ariaLabel={ariaLabel}
      className="h-full w-full"
      mountScene={mountScene}
      fallback={
        <NetworkCoreFallback
          focusAreas={focusAreas}
          activeIndex={activeIndex}
        />
      }
    />
  );
}

export default NetworkCore3D;
