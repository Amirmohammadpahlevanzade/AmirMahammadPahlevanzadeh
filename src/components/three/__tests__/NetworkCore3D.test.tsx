import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createNetworkCoreScene } from '@/components/three/NetworkCore3D';
import { getScenePalette } from '@/lib/webgl';

describe('NetworkCore3D shader scene', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('builds shader-based Fresnel globe, Fibonacci particle field, and updates uniforms on setPalette', () => {
    const fakeCanvas = document.createElement('canvas');
    const createdScenes: THREE.Scene[] = [];

    const renderCameras: THREE.PerspectiveCamera[] = [];
    const mockRenderer = {
      domElement: fakeCanvas,
      setPixelRatio: vi.fn(),
      setSize: vi.fn(),
      render: vi.fn((scene: THREE.Scene, camera: THREE.PerspectiveCamera) => {
        if (!createdScenes.includes(scene)) {
          createdScenes.push(scene);
        }
        renderCameras.push(camera);
      }),
      dispose: vi.fn(),
    } as unknown as THREE.WebGLRenderer;

    const handle = createNetworkCoreScene({
      container: document.createElement('div'),
      initialPalette: getScenePalette('dark'),
      nodeCount: 6,
      getActiveIndex: () => 1,
      onSelectIndex: vi.fn(),
      createRenderer: () => mockRenderer,
    });

    const scene = createdScenes[0];
    expect(scene).toBeDefined();

    const shaderMaterials: THREE.ShaderMaterial[] = [];
    let pointCount = 0;

    scene.traverse((obj) => {
      if (obj instanceof THREE.Points) {
        const pos = obj.geometry.getAttribute('position');
        if (pos) pointCount += pos.count;
      }
      if (
        (obj instanceof THREE.Mesh ||
          obj instanceof THREE.Points ||
          obj instanceof THREE.Line) &&
        obj.material instanceof THREE.ShaderMaterial
      ) {
        shaderMaterials.push(obj.material);
      }
    });

    expect(pointCount).toBeGreaterThanOrEqual(2500);
    expect(shaderMaterials.length).toBeGreaterThanOrEqual(3);

    const haloMaterial = shaderMaterials.find(
      (mat) => mat.side === THREE.BackSide
    );
    expect(haloMaterial).toBeDefined();
    expect(haloMaterial?.fragmentShader).toContain('-dot(');

    let globeOrder = -1;
    let pointsOrder = -1;
    scene.traverse((obj) => {
      if (obj instanceof THREE.Points) {
        pointsOrder = obj.renderOrder;
      } else if (
        obj instanceof THREE.Mesh &&
        obj.material instanceof THREE.ShaderMaterial &&
        obj.material.side !== THREE.BackSide
      ) {
        globeOrder = obj.renderOrder;
      }
    });
    expect(pointsOrder).toBeGreaterThan(globeOrder);
    expect(renderCameras[0]?.position.z).toBeGreaterThanOrEqual(5.8);

    const lightPalette = getScenePalette('light');
    handle.setPalette?.(lightPalette);

    const hasUpdatedPrimary = shaderMaterials.some((mat) => {
      const u = mat.uniforms?.uPrimary?.value;
      return u instanceof THREE.Color && `#${u.getHexString()}` === lightPalette.primary;
    });
    expect(hasUpdatedPrimary).toBe(true);

    handle.dispose();
  });
});
