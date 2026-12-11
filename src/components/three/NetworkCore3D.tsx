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

interface SatelliteData {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  curve: THREE.QuadraticBezierCurve3;
  lineMaterial: THREE.LineBasicMaterial;
  packetT: number;
  packetSpeed: number;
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
  const rx = 92;
  const ry = 64;

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <svg
        viewBox="0 0 320 240"
        className="h-full w-full max-w-[320px]"
        fill="none"
        aria-hidden="true"
      >
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeDasharray="4 6"
          className="text-primary"
        />
        <circle
          cx={cx}
          cy={cy}
          r="34"
          stroke="currentColor"
          strokeOpacity="0.3"
          className="text-secondary"
        />
        <circle
          cx={cx}
          cy={cy}
          r="14"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          className="text-primary"
        />
        {focusAreas.map((_, idx) => {
          const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
          const nx = cx + Math.cos(angle) * rx;
          const ny = cy + Math.sin(angle) * ry;
          const isActive = activeIndex === idx;
          return (
            <g key={idx}>
              <line
                x1={cx}
                y1={cy}
                x2={nx}
                y2={ny}
                stroke="currentColor"
                strokeOpacity={isActive ? 0.85 : 0.25}
                strokeWidth={isActive ? 1.8 : 1}
                className={isActive ? 'text-primary' : 'text-muted-foreground'}
              />
              <circle
                cx={nx}
                cy={ny}
                r={isActive ? 6.5 : 4.5}
                fill="currentColor"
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
 * Interactive Three.js WebGL Network Core: geodesic outer shell, luminous inner
 * octahedron, orbital satellite nodes mapped to focusAreas, curved fiber-optic
 * links, traveling packet pulses, and pointer drag-to-inspect rotation.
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
    (container: HTMLElement, initialPalette: ScenePalette): Scene3DHandle => {
      const width = Math.max(260, container.clientWidth || 360);
      const height = Math.max(240, container.clientHeight || 280);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
      camera.position.set(0, 0.35, 5.1);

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
      renderer.domElement.style.cursor = 'grab';
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
      const keyLight = new THREE.PointLight(initialPalette.primary, 2.8, 18);
      keyLight.position.set(3.2, 2.8, 4.2);
      const rimLight = new THREE.PointLight(initialPalette.secondary, 2.2, 18);
      rimLight.position.set(-3.5, -2.2, 3.0);
      scene.add(ambientLight, keyLight, rimLight);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // Outer geodesic wireframe shell
      const shellGeom = new THREE.IcosahedronGeometry(1.18, 1);
      const shellMat = new THREE.MeshBasicMaterial({
        color: initialPalette.primary,
        wireframe: true,
        transparent: true,
        opacity: initialPalette.isDark ? 0.24 : 0.32,
      });
      const shellMesh = new THREE.Mesh(shellGeom, shellMat);
      rootGroup.add(shellMesh);

      // Inner faceted core
      const coreGeom = new THREE.OctahedronGeometry(0.46, 0);
      const coreMat = new THREE.MeshStandardMaterial({
        color: initialPalette.primary,
        emissive: initialPalette.primary,
        emissiveIntensity: initialPalette.isDark ? 0.65 : 0.35,
        roughness: 0.25,
        metalness: 0.75,
        flatShading: true,
      });
      const coreMesh = new THREE.Mesh(coreGeom, coreMat);
      rootGroup.add(coreMesh);

      // Tilted orbital ring + satellites
      const orbitGroup = new THREE.Group();
      orbitGroup.rotation.x = 0.38;
      orbitGroup.rotation.z = -0.18;
      rootGroup.add(orbitGroup);

      const ringGeom = new THREE.TorusGeometry(1.95, 0.012, 8, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: initialPalette.grid,
        transparent: true,
        opacity: initialPalette.isDark ? 0.55 : 0.65,
      });
      const ringMesh = new THREE.Mesh(ringGeom, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      orbitGroup.add(ringMesh);

      const nodeGeom = new THREE.SphereGeometry(0.11, 18, 18);
      const satellites: SatelliteData[] = [];
      const linkGeometries: THREE.BufferGeometry[] = [];
      const packetPositions = new Float32Array(nodeCount * 3);
      const packetGeom = new THREE.BufferGeometry();
      packetGeom.setAttribute(
        'position',
        new THREE.BufferAttribute(packetPositions, 3)
      );
      const packetMat = new THREE.PointsMaterial({
        color: initialPalette.primary,
        size: 0.09,
        transparent: true,
        opacity: 0.95,
      });
      const packetPoints = new THREE.Points(packetGeom, packetMat);
      orbitGroup.add(packetPoints);

      for (let i = 0; i < nodeCount; i += 1) {
        const angle = (i / nodeCount) * Math.PI * 2;
        const radius = 1.95;
        const pos = new THREE.Vector3(
          Math.cos(angle) * radius,
          Math.sin(angle * 2) * 0.24,
          Math.sin(angle) * radius
        );

        const mat = new THREE.MeshStandardMaterial({
          color: initialPalette.secondary,
          emissive: initialPalette.secondary,
          emissiveIntensity: 0.35,
          roughness: 0.3,
          metalness: 0.6,
        });
        const mesh = new THREE.Mesh(nodeGeom, mat);
        mesh.position.copy(pos);
        mesh.userData = { index: i };
        orbitGroup.add(mesh);

        const mid = pos.clone().multiplyScalar(0.5);
        mid.y += i % 2 === 0 ? 0.42 : -0.36;
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, 0, 0),
          mid,
          pos
        );
        const curvePoints = curve.getPoints(24);
        const lineGeom = new THREE.BufferGeometry().setFromPoints(curvePoints);
        linkGeometries.push(lineGeom);

        const lineMat = new THREE.LineBasicMaterial({
          color: initialPalette.primary,
          transparent: true,
          opacity: 0.28,
        });
        const line = new THREE.Line(lineGeom, lineMat);
        orbitGroup.add(line);

        satellites.push({
          mesh,
          material: mat,
          curve,
          lineMaterial: lineMat,
          packetT: i / nodeCount,
          packetSpeed: 0.22 + (i % 3) * 0.05,
        });
      }

      // Pointer drag-to-inspect & raycast hover/click
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let isDragging = false;
      let dragStartX = 0;
      let dragStartY = 0;
      let targetRotY = 0;
      let targetRotX = 0.12;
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
          targetRotX = Math.max(-0.7, Math.min(0.7, targetRotX + dy * 0.006));
          return;
        }

        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(
          satellites.map((s) => s.mesh),
          false
        );
        if (hits.length > 0) {
          const idx = hits[0].object.userData.index as number;
          renderer.domElement.style.cursor = 'pointer';
          onSelectRef.current?.(idx);
        } else {
          renderer.domElement.style.cursor = 'grab';
        }
      };

      const onPointerUp = () => {
        isDragging = false;
        renderer.domElement.style.cursor = 'grab';
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);

      let resizeObserver: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0];
          if (!entry) return;
          const w = Math.max(240, Math.floor(entry.contentRect.width));
          const h = Math.max(220, Math.floor(entry.contentRect.height));
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        });
        resizeObserver.observe(container);
      }

      let active = true;
      let rafId = 0;
      let lastTime = performance.now();
      const tmpPoint = new THREE.Vector3();

      const animate = (now: number) => {
        if (!active) return;
        rafId = window.requestAnimationFrame(animate);

        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (!isDragging) {
          targetRotY += dt * 0.24;
        }

        rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.08;
        rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.08;
        shellMesh.rotation.y -= dt * 0.14;
        coreMesh.rotation.y += dt * 0.45;
        coreMesh.rotation.x += dt * 0.22;

        const hovered = activeIndexRef.current;
        const posAttr = packetGeom.getAttribute('position') as THREE.BufferAttribute;

        for (let i = 0; i < satellites.length; i += 1) {
          const sat = satellites[i];
          const isHighlighted = hovered === i;
          const targetScale = isHighlighted ? 1.65 : 1;
          sat.mesh.scale.lerp(
            tmpPoint.set(targetScale, targetScale, targetScale),
            0.14
          );
          sat.material.color.set(
            isHighlighted ? currentPalette.primary : currentPalette.secondary
          );
          sat.material.emissive.set(
            isHighlighted ? currentPalette.primary : currentPalette.secondary
          );
          sat.material.emissiveIntensity = isHighlighted ? 1.15 : 0.35;
          sat.lineMaterial.opacity = isHighlighted ? 0.92 : 0.25;

          sat.packetT = (sat.packetT + dt * sat.packetSpeed) % 1;
          sat.curve.getPoint(sat.packetT, tmpPoint);
          posAttr.setXYZ(i, tmpPoint.x, tmpPoint.y, tmpPoint.z);
        }
        posAttr.needsUpdate = true;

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
          currentPalette = palette;
          keyLight.color.set(palette.primary);
          rimLight.color.set(palette.secondary);
          shellMat.color.set(palette.primary);
          shellMat.opacity = palette.isDark ? 0.24 : 0.32;
          coreMat.color.set(palette.primary);
          coreMat.emissive.set(palette.primary);
          coreMat.emissiveIntensity = palette.isDark ? 0.65 : 0.35;
          ringMat.color.set(palette.grid);
          packetMat.color.set(palette.primary);
          for (const sat of satellites) {
            sat.lineMaterial.color.set(palette.primary);
          }
        },
        dispose() {
          active = false;
          if (rafId) {
            window.cancelAnimationFrame(rafId);
          }
          resizeObserver?.disconnect();
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          renderer.domElement.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);

          shellGeom.dispose();
          shellMat.dispose();
          coreGeom.dispose();
          coreMat.dispose();
          ringGeom.dispose();
          ringMat.dispose();
          nodeGeom.dispose();
          packetGeom.dispose();
          packetMat.dispose();
          for (const g of linkGeometries) g.dispose();
          for (const s of satellites) {
            s.material.dispose();
            s.lineMaterial.dispose();
          }
          renderer.dispose();
          renderer.domElement.remove();
        },
      };
    },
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
