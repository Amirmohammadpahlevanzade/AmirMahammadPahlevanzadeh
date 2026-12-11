import * as React from 'react';
import * as THREE from 'three';
import {
  Scene3DCanvas,
  type Scene3DHandle,
} from '@/components/three/Scene3DCanvas';
import type { ScenePalette } from '@/lib/webgl';

export type SignalActivityState = 'idle' | 'typing' | 'submitting' | 'success';

export interface ContactSignal3DProps {
  activityState: SignalActivityState;
  ariaLabel: string;
}

export interface CreateContactSignalOptions {
  container: HTMLElement;
  initialPalette: ScenePalette;
  getActivityState: () => SignalActivityState;
  createRenderer?: () => THREE.WebGLRenderer;
}

const RIBBON_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uAmplitude;
  uniform float uFrequency;
  uniform float uLayerOffset;
  uniform float uPulse;

  varying vec2 vUv;
  varying float vElev;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float wave1 = sin(pos.x * uFrequency + uTime * 1.45 + uLayerOffset) * uAmplitude;
    float wave2 = cos(pos.x * (uFrequency * 0.55) - uTime * 0.95 + pos.y * 1.8) * (uAmplitude * 0.52);
    float radial = exp(-dot(pos.xy * vec2(0.32, 0.72), pos.xy * vec2(0.32, 0.72)));
    float burst = sin(length(pos.xy) * 3.8 - uTime * 3.2) * uPulse * 0.12 * radial;

    float elev = (wave1 + wave2) * (0.45 + 0.55 * radial) + burst;
    pos.z += elev;
    vElev = elev;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const RIBBON_FRAG = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uLayerMix;
  uniform float uLayerOpacity;
  uniform float uPulse;
  uniform float uIsDark;

  varying vec2 vUv;
  varying float vElev;

  void main() {
    // 2D Gaussian + boundary smoothstep fade so ribbon borders dissolve to exact 0
    vec2 centered = (vUv - 0.5) * 2.0;
    float maskX = exp(-centered.x * centered.x * 3.2);
    float maskY = exp(-centered.y * centered.y * 4.4);
    float boundX = smoothstep(1.0, 0.72, abs(centered.x));
    float boundY = smoothstep(1.0, 0.72, abs(centered.y));
    float edgeMask = maskX * maskY * boundX * boundY;

    // Fine contour isolines + subtle traveling harmonic crest
    float iso = 0.5 + 0.5 * cos(vElev * 28.0 - uTime * 1.1);
    float contour = pow(iso, 4.5);
    float crest = smoothstep(-0.08, 0.24, vElev);

    vec3 col = mix(uPrimary, uSecondary, clamp(uLayerMix + centered.x * 0.25, 0.0, 1.0));
    col = mix(col, vec3(1.0), contour * (uIsDark > 0.5 ? 0.36 : 0.14) + uPulse * 0.18);

    float themeGain = uIsDark > 0.5 ? 1.0 : 0.72;
    float alpha = edgeMask * (0.14 + 0.62 * contour + 0.24 * crest) * uLayerOpacity * themeGain;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

const STREAM_VERT = /* glsl */ `
  attribute float aSeed;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uAmplitude;
  uniform float uFrequency;

  varying float vSeed;
  varying float vFade;

  void main() {
    vSeed = aSeed;
    vec3 pos = position;

    // Drift along X seamlessly in [-3.1, 3.1]
    float span = 6.2;
    float shiftedX = mod(pos.x + uTime * (0.45 + aSeed * 0.25) + 3.1, span) - 3.1;
    pos.x = shiftedX;

    float wave = sin(pos.x * uFrequency + uTime * 1.45) * uAmplitude;
    float sub = cos(pos.x * (uFrequency * 0.55) - uTime * 0.95 + pos.y * 1.8) * (uAmplitude * 0.52);
    float radial = exp(-dot(pos.xy * vec2(0.32, 0.72), pos.xy * vec2(0.32, 0.72)));
    pos.z += (wave + sub) * (0.45 + 0.55 * radial) + 0.06;

    float edgeX = exp(-(pos.x / 2.2) * (pos.x / 2.2)) * smoothstep(3.1, 2.3, abs(pos.x));
    vFade = edgeX;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = (9.0 + 7.0 * fract(aSeed * 11.7)) * uPixelRatio / max(1.0, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STREAM_FRAG = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uIsDark;

  varying float vSeed;
  varying float vFade;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float glow = exp(-dist * dist * 16.0);
    vec3 col = mix(uPrimary, uSecondary, fract(vSeed * 6.31));
    float alpha = glow * vFade * (uIsDark > 0.5 ? 0.92 : 0.78);
    gl_FragColor = vec4(col, alpha);
  }
`;

function seededUnit(index: number, salt: number): number {
  const x = Math.sin(index * 19.13 + salt * 73.91) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Creates a layered GLSL volumetric interference wave + carrier particle stream
 * reacting smoothly to ContactForm activity state.
 */
export function createContactSignalScene({
  container,
  initialPalette,
  getActivityState,
  createRenderer,
}: CreateContactSignalOptions): Scene3DHandle {
  const width = Math.max(240, container.clientWidth || 360);
  const height = Math.max(130, container.clientHeight || 160);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 1.35, 3.85);
  camera.lookAt(0, 0, 0);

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
  rootGroup.rotation.x = -Math.PI / 2.65;
  scene.add(rootGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const shaderMaterials: THREE.ShaderMaterial[] = [];

  const initialBlending = initialPalette.isDark
    ? THREE.AdditiveBlending
    : THREE.NormalBlending;
  const initialIsDark = initialPalette.isDark ? 1.0 : 0.0;

  // 1. Three Layered GLSL Interference Wave Ribbons
  const ribbonGeom = new THREE.PlaneGeometry(6.8, 2.8, 128, 36);
  geometries.push(ribbonGeom);

  const layerConfigs = [
    { offset: 0.0, mix: 0.15, opacity: 0.92, yShift: 0.0, zShift: 0.0 },
    { offset: 1.45, mix: 0.55, opacity: 0.68, yShift: 0.14, zShift: -0.14 },
    { offset: 2.85, mix: 0.88, opacity: 0.5, yShift: -0.14, zShift: -0.26 },
  ];

  const ribbonMats: THREE.ShaderMaterial[] = [];
  for (const cfg of layerConfigs) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERT,
      fragmentShader: RIBBON_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: initialBlending,
      uniforms: {
        uTime: { value: 0 },
        uAmplitude: { value: 0.16 },
        uFrequency: { value: 1.55 },
        uLayerOffset: { value: cfg.offset },
        uLayerMix: { value: cfg.mix },
        uLayerOpacity: { value: cfg.opacity },
        uPulse: { value: 0 },
        uPrimary: { value: new THREE.Color(initialPalette.primary) },
        uSecondary: { value: new THREE.Color(initialPalette.secondary) },
        uIsDark: { value: initialIsDark },
      },
    });
    materials.push(mat);
    shaderMaterials.push(mat);
    ribbonMats.push(mat);

    const mesh = new THREE.Mesh(ribbonGeom, mat);
    mesh.position.set(0, cfg.yShift, cfg.zShift);
    rootGroup.add(mesh);
  }

  // 2. 360-Particle GLSL Carrier Stream Riding Wave Crests
  const particleCount = 360;
  const streamPositions = new Float32Array(particleCount * 3);
  const streamSeeds = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i += 1) {
    streamPositions[i * 3] = (seededUnit(i, 1) - 0.5) * 6.2;
    streamPositions[i * 3 + 1] = (seededUnit(i, 2) - 0.5) * 1.9;
    streamPositions[i * 3 + 2] = (seededUnit(i, 3) - 0.5) * 0.08;
    streamSeeds[i] = (i % 499) / 499;
  }

  const streamGeom = new THREE.BufferGeometry();
  streamGeom.setAttribute(
    'position',
    new THREE.BufferAttribute(streamPositions, 3)
  );
  streamGeom.setAttribute('aSeed', new THREE.BufferAttribute(streamSeeds, 1));
  geometries.push(streamGeom);

  const streamMat = new THREE.ShaderMaterial({
    vertexShader: STREAM_VERT,
    fragmentShader: STREAM_FRAG,
    transparent: true,
    depthWrite: false,
    blending: initialBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uAmplitude: { value: 0.16 },
      uFrequency: { value: 1.55 },
      uPrimary: { value: new THREE.Color(initialPalette.primary) },
      uSecondary: { value: new THREE.Color(initialPalette.secondary) },
      uIsDark: { value: initialIsDark },
    },
  });
  materials.push(streamMat);
  shaderMaterials.push(streamMat);
  rootGroup.add(new THREE.Points(streamGeom, streamMat));

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(220, Math.floor(entry.contentRect.width));
      const h = Math.max(120, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);
  }

  let active = true;
  let rafId = 0;
  let lastTime = performance.now();
  let phase = 0;
  let currentAmp = 0.16;
  let currentFreq = 1.55;
  let currentSpeed = 1.15;
  let currentPulse = 0.0;

  const renderFrame = (dt: number) => {
    const state = getActivityState();
    const targetAmp =
      state === 'submitting'
        ? 0.34
        : state === 'typing'
          ? 0.27
          : state === 'success'
            ? 0.23
            : 0.15;
    const targetFreq =
      state === 'submitting'
        ? 2.25
        : state === 'typing'
          ? 1.9
          : state === 'success'
            ? 1.4
            : 1.5;
    const targetSpeed =
      state === 'submitting'
        ? 2.8
        : state === 'typing'
          ? 1.95
          : state === 'success'
            ? 1.35
            : 1.05;
    const targetPulse =
      state === 'success' ? 1.0 : state === 'submitting' ? 0.65 : 0.1;

    currentAmp += (targetAmp - currentAmp) * 0.08;
    currentFreq += (targetFreq - currentFreq) * 0.08;
    currentSpeed += (targetSpeed - currentSpeed) * 0.08;
    currentPulse += (targetPulse - currentPulse) * 0.08;
    phase += dt * currentSpeed;

    for (const mat of ribbonMats) {
      mat.uniforms.uTime.value = phase;
      mat.uniforms.uAmplitude.value = currentAmp;
      mat.uniforms.uFrequency.value = currentFreq;
      mat.uniforms.uPulse.value = currentPulse;
    }

    streamMat.uniforms.uTime.value = phase;
    streamMat.uniforms.uAmplitude.value = currentAmp;
    streamMat.uniforms.uFrequency.value = currentFreq;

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
    },
    dispose() {
      active = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver?.disconnect();
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

function SignalWaveFallback({
  activityState,
}: {
  activityState: SignalActivityState;
}) {
  const isActive = activityState === 'typing' || activityState === 'submitting';
  const isSuccess = activityState === 'success';

  return (
    <div className="flex h-full w-full items-center justify-center p-3">
      <svg
        viewBox="0 0 300 120"
        className="h-full w-full max-w-[300px]"
        fill="none"
        aria-hidden="true"
      >
        <path
          d={
            isActive
              ? 'M 10 60 Q 45 18 80 60 T 150 60 T 220 60 T 290 60'
              : 'M 10 60 Q 45 42 80 60 T 150 60 T 220 60 T 290 60'
          }
          stroke="currentColor"
          strokeWidth={isSuccess ? 2.2 : 1.5}
          className={isSuccess ? 'text-primary' : 'text-secondary'}
        />
        <path
          d="M 10 60 Q 45 78 80 60 T 150 60 T 220 60 T 290 60"
          stroke="currentColor"
          strokeOpacity="0.4"
          strokeWidth="1.1"
          className="text-primary"
        />
        <circle
          cx="150"
          cy="60"
          r={isSuccess ? 22 : 14}
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeDasharray="3 4"
          className="text-primary"
        />
      </svg>
    </div>
  );
}

/**
 * Interactive GLSL volumetric interference wave & particle carrier stream
 * reacting smoothly to ContactForm activity state.
 */
export function ContactSignal3D({
  activityState,
  ariaLabel,
}: ContactSignal3DProps) {
  const activityRef = React.useRef<SignalActivityState>(activityState);

  React.useEffect(() => {
    activityRef.current = activityState;
  }, [activityState]);

  const mountScene = React.useCallback(
    (container: HTMLElement, initialPalette: ScenePalette): Scene3DHandle =>
      createContactSignalScene({
        container,
        initialPalette,
        getActivityState: () => activityRef.current,
      }),
    []
  );

  return (
    <Scene3DCanvas
      ariaLabel={ariaLabel}
      className="h-full w-full"
      mountScene={mountScene}
      fallback={<SignalWaveFallback activityState={activityState} />}
    />
  );
}

export default ContactSignal3D;
