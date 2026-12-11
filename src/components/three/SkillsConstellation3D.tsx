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

interface ClusterHub {
  id: string;
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  cageMat: THREE.LineBasicMaterial;
  satMat: THREE.MeshBasicMaterial;
  satellites: THREE.Group;
  anchor: THREE.Vector3;
}

export interface CreateSkillsConstellationOptions {
  container: HTMLElement;
  initialPalette: ScenePalette;
  clusters: SkillsClusterInput[];
  getActiveClusterId: () => string | null;
  onSelectCluster: (id: string | null) => void;
  createRenderer?: () => THREE.WebGLRenderer;
}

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

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(0, 0.85, 6.2);

  const renderer = createRenderer
    ? createRenderer()
    : new THREE.WebGLRenderer({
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

  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  const keyLight = new THREE.PointLight(initialPalette.primary, 2.8, 22);
  keyLight.position.set(2.5, 3.2, 4.5);
  const fillLight = new THREE.PointLight(initialPalette.secondary, 2.4, 22);
  fillLight.position.set(-3.2, -1.5, 3.8);
  scene.add(ambient, keyLight, fillLight);

  const constellationGroup = new THREE.Group();
  scene.add(constellationGroup);

  const anchors = [
    new THREE.Vector3(-2.35, -0.15, 0.15),
    new THREE.Vector3(0, 0.45, -0.35),
    new THREE.Vector3(2.35, -0.15, 0.15),
  ];

  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];
  const hubs: ClusterHub[] = [];

  const satGeom = new THREE.SphereGeometry(0.065, 12, 12);
  geometriesToDispose.push(satGeom);

  clusters.slice(0, 3).forEach((cluster, idx) => {
    const anchor = anchors[idx] ?? new THREE.Vector3(0, 0, 0);
    const group = new THREE.Group();
    group.position.copy(anchor);
    constellationGroup.add(group);

    let coreGeom: THREE.BufferGeometry;
    if (idx === 0) {
      coreGeom = new THREE.BoxGeometry(0.72, 0.88, 0.56);
    } else if (idx === 1) {
      coreGeom = new THREE.OctahedronGeometry(0.62, 0);
    } else {
      coreGeom = new THREE.DodecahedronGeometry(0.56, 0);
    }
    geometriesToDispose.push(coreGeom);

    const accentColor =
      idx === 1 ? initialPalette.secondary : initialPalette.primary;
    const coreMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: initialPalette.isDark ? 0.5 : 0.25,
      roughness: 0.3,
      metalness: 0.72,
      flatShading: true,
    });
    materialsToDispose.push(coreMat);

    const coreMesh = new THREE.Mesh(coreGeom, coreMat);
    coreMesh.userData = { clusterId: cluster.id };
    group.add(coreMesh);

    const edgesGeom = new THREE.EdgesGeometry(coreGeom);
    geometriesToDispose.push(edgesGeom);
    const cageMat = new THREE.LineBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.85,
    });
    materialsToDispose.push(cageMat);
    const cage = new THREE.LineSegments(edgesGeom, cageMat);
    cage.scale.setScalar(1.24);
    group.add(cage);

    const satellites = new THREE.Group();
    group.add(satellites);

    const count = Math.max(3, cluster.skillCount);
    const satMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.9,
    });
    materialsToDispose.push(satMat);

    for (let s = 0; s < count; s += 1) {
      const theta = (s / count) * Math.PI * 2;
      const sat = new THREE.Mesh(satGeom, satMat);
      sat.position.set(
        Math.cos(theta) * 1.05,
        Math.sin(theta * 2) * 0.26,
        Math.sin(theta) * 1.05
      );
      satellites.add(sat);
    }

    hubs.push({
      id: cluster.id,
      group,
      coreMesh,
      coreMat,
      cageMat,
      satMat,
      satellites,
      anchor,
    });
  });

  // Inter-cluster fiber links
  const linkMat = new THREE.LineBasicMaterial({
    color: initialPalette.grid,
    transparent: true,
    opacity: initialPalette.isDark ? 0.7 : 0.85,
  });
  materialsToDispose.push(linkMat);

  for (let i = 0; i < hubs.length; i += 1) {
    const next = hubs[(i + 1) % hubs.length];
    if (!next || next === hubs[i]) continue;
    const mid = hubs[i].anchor.clone().add(next.anchor).multiplyScalar(0.5);
    mid.y += 0.45;
    const curve = new THREE.QuadraticBezierCurve3(
      hubs[i].anchor,
      mid,
      next.anchor
    );
    const bridgeGeom = new THREE.BufferGeometry().setFromPoints(
      curve.getPoints(24)
    );
    geometriesToDispose.push(bridgeGeom);
    constellationGroup.add(new THREE.Line(bridgeGeom, linkMat));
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
    pointerHoverX = pointer.x * 0.16;
    pointerHoverY = pointer.y * 0.08;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      hubs.map((h) => h.coreMesh),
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
      hubs.map((h) => h.coreMesh),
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
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);
  }

  let active = true;
  let rafId = 0;
  let lastTime = performance.now();
  let currentPalette = initialPalette;
  const desiredCameraPos = new THREE.Vector3(0, 0.85, 6.2);
  const lookTarget = new THREE.Vector3(0, 0.05, 0);
  const desiredLookTarget = new THREE.Vector3(0, 0.05, 0);
  const tmpScale = new THREE.Vector3();

  const renderFrame = (dt: number) => {
    const focusedId = getActiveClusterId();
    const focusedHub = hubs.find((h) => h.id === focusedId) ?? null;

    if (focusedHub) {
      desiredCameraPos.set(
        focusedHub.anchor.x * 0.55 + pointerHoverX,
        focusedHub.anchor.y + 0.65 + pointerHoverY,
        4.85
      );
      desiredLookTarget.copy(focusedHub.anchor);
    } else {
      desiredCameraPos.set(pointerHoverX * 1.8, 0.85 + pointerHoverY, 6.2);
      desiredLookTarget.set(0, 0.05, 0);
    }

    camera.position.lerp(desiredCameraPos, 0.06);
    lookTarget.lerp(desiredLookTarget, 0.08);
    camera.lookAt(lookTarget);

    const baseIntensity = currentPalette.isDark ? 0.45 : 0.25;
    const focusedIntensity = currentPalette.isDark ? 1.0 : 0.55;
    const dimmedIntensity = currentPalette.isDark ? 0.14 : 0.08;

    hubs.forEach((hub, idx) => {
      const isFocused = focusedId === null || focusedId === hub.id;
      const targetScale = focusedId === hub.id ? 1.24 : isFocused ? 1 : 0.82;
      hub.group.scale.lerp(
        tmpScale.set(targetScale, targetScale, targetScale),
        0.09
      );
      hub.coreMesh.rotation.y += dt * (0.45 + idx * 0.08);
      hub.coreMesh.rotation.x += dt * 0.18;
      hub.satellites.rotation.y -= dt * (0.55 - idx * 0.06);
      hub.coreMat.emissiveIntensity =
        focusedId === hub.id
          ? focusedIntensity
          : isFocused
            ? baseIntensity
            : dimmedIntensity;
      hub.cageMat.opacity = isFocused ? 0.85 : 0.28;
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
      keyLight.color.set(palette.primary);
      fillLight.color.set(palette.secondary);
      linkMat.color.set(palette.grid);
      linkMat.opacity = palette.isDark ? 0.7 : 0.85;
      hubs.forEach((hub, idx) => {
        const c = idx === 1 ? palette.secondary : palette.primary;
        hub.coreMat.color.set(c);
        hub.coreMat.emissive.set(c);
        hub.cageMat.color.set(c);
        hub.satMat.color.set(c);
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
      for (const g of geometriesToDispose) g.dispose();
      for (const m of materialsToDispose) m.dispose();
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
                strokeOpacity="0.35"
                className={idx === 1 ? 'text-secondary' : 'text-primary'}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r="9"
                fill="currentColor"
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
 * Interactive Three.js 3D Topology Constellation displaying three distinct
 * infrastructure/networking/professional hubs with orbiting skill nodes and
 * smooth camera focus transitions.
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
