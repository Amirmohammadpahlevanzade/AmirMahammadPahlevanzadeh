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
          strokeWidth={isSuccess ? 2.4 : 1.8}
          className={isSuccess ? 'text-primary' : 'text-secondary'}
        />
        <path
          d="M 10 60 Q 45 78 80 60 T 150 60 T 220 60 T 290 60"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          className="text-primary"
        />
        <circle
          cx="150"
          cy="60"
          r={isSuccess ? 24 : 16}
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeDasharray="3 4"
          className="text-primary"
        />
        <circle cx="150" cy="60" r="4.5" fill="currentColor" className="text-primary" />
      </svg>
    </div>
  );
}

/**
 * Interactive Three.js 3D Signal Beacon & Frequency Surface whose wave amplitude,
 * frequency, and beacon ring expansion react smoothly to ContactForm activity.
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
    (container: HTMLElement, initialPalette: ScenePalette): Scene3DHandle => {
      const width = Math.max(240, container.clientWidth || 360);
      const height = Math.max(130, container.clientHeight || 160);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 1.85, 4.2);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.appendChild(renderer.domElement);

      // Undulating frequency particle grid
      const cols = 26;
      const rows = 14;
      const count = cols * rows;
      const positions = new Float32Array(count * 3);
      const gridGeom = new THREE.BufferGeometry();

      let ptr = 0;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          positions[ptr++] = (c - (cols - 1) / 2) * 0.22;
          positions[ptr++] = 0;
          positions[ptr++] = (r - (rows - 1) / 2) * 0.22;
        }
      }
      gridGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const gridMat = new THREE.PointsMaterial({
        color: initialPalette.primary,
        size: 0.055,
        transparent: true,
        opacity: 0.88,
      });
      const pointsMesh = new THREE.Points(gridGeom, gridMat);
      scene.add(pointsMesh);

      // Concentric signal beacon torus rings
      const ringGeom1 = new THREE.TorusGeometry(0.68, 0.015, 8, 64);
      const ringGeom2 = new THREE.TorusGeometry(1.05, 0.012, 8, 64);
      const ringMat1 = new THREE.MeshBasicMaterial({
        color: initialPalette.secondary,
        transparent: true,
        opacity: 0.65,
      });
      const ringMat2 = new THREE.MeshBasicMaterial({
        color: initialPalette.primary,
        transparent: true,
        opacity: 0.45,
      });

      const ring1 = new THREE.Mesh(ringGeom1, ringMat1);
      ring1.rotation.x = Math.PI / 2;
      ring1.position.y = 0.22;

      const ring2 = new THREE.Mesh(ringGeom2, ringMat2);
      ring2.rotation.x = Math.PI / 2;
      ring2.position.y = 0.14;

      scene.add(ring1, ring2);

      let resizeObserver: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0];
          if (!entry) return;
          const w = Math.max(220, Math.floor(entry.contentRect.width));
          const h = Math.max(120, Math.floor(entry.contentRect.height));
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        });
        resizeObserver.observe(container);
      }

      let active = true;
      let rafId = 0;
      let lastTime = performance.now();
      let phase = 0;
      let currentAmp = 0.14;
      let currentSpeed = 1.6;
      let currentRingScale = 1;

      const animate = (now: number) => {
        if (!active) return;
        rafId = window.requestAnimationFrame(animate);

        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const state = activityRef.current;
        const targetAmp =
          state === 'submitting'
            ? 0.36
            : state === 'typing'
              ? 0.28
              : state === 'success'
                ? 0.22
                : 0.13;
        const targetSpeed =
          state === 'submitting'
            ? 5.2
            : state === 'typing'
              ? 3.4
              : state === 'success'
                ? 2.2
                : 1.5;
        const targetRingScale = state === 'success' ? 1.28 : state === 'typing' ? 1.12 : 1;

        currentAmp += (targetAmp - currentAmp) * 0.08;
        currentSpeed += (targetSpeed - currentSpeed) * 0.08;
        currentRingScale += (targetRingScale - currentRingScale) * 0.08;
        phase += dt * currentSpeed;

        const posAttr = gridGeom.getAttribute('position') as THREE.BufferAttribute;
        let idx = 0;
        for (let r = 0; r < rows; r += 1) {
          for (let c = 0; c < cols; c += 1) {
            const x = posAttr.getX(idx);
            const z = posAttr.getZ(idx);
            const dist = Math.sqrt(x * x + z * z);
            const y =
              Math.sin(dist * 2.4 - phase) * currentAmp +
              Math.cos(x * 1.4 + phase * 0.6) * (currentAmp * 0.35);
            posAttr.setY(idx, y);
            idx += 1;
          }
        }
        posAttr.needsUpdate = true;

        ring1.scale.setScalar(
          currentRingScale + Math.sin(phase * 1.2) * 0.06
        );
        ring2.scale.setScalar(
          currentRingScale + Math.cos(phase * 0.9) * 0.08
        );
        ring1.rotation.z += dt * 0.35;
        ring2.rotation.z -= dt * 0.22;

        renderer.render(scene, camera);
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
          gridMat.color.set(palette.primary);
          ringMat1.color.set(palette.secondary);
          ringMat2.color.set(palette.primary);
        },
        dispose() {
          active = false;
          if (rafId) {
            window.cancelAnimationFrame(rafId);
          }
          resizeObserver?.disconnect();
          gridGeom.dispose();
          gridMat.dispose();
          ringGeom1.dispose();
          ringGeom2.dispose();
          ringMat1.dispose();
          ringMat2.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        },
      };
    },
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
