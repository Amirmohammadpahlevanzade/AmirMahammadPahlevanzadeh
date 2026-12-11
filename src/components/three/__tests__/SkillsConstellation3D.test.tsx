import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createSkillsConstellationScene } from '@/components/three/SkillsConstellation3D';
import { getScenePalette } from '@/lib/webgl';

describe('SkillsConstellation3D shader scene', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('builds a GLSL topology shader field, volumetric beacons, and syncs shader uniforms on setPalette', () => {
    const fakeCanvas = document.createElement('canvas');
    const createdScenes: THREE.Scene[] = [];
    let latestCamera: THREE.PerspectiveCamera | null = null;
    const rafCallbacks: FrameRequestCallback[] = [];

    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const mockRenderer = {
      domElement: fakeCanvas,
      setPixelRatio: vi.fn(),
      setSize: vi.fn(),
      render: vi.fn((scene: THREE.Scene, camera: THREE.PerspectiveCamera) => {
        if (!createdScenes.includes(scene)) {
          createdScenes.push(scene);
        }
        latestCamera = camera;
      }),
      dispose: vi.fn(),
    } as unknown as THREE.WebGLRenderer;

    const handle = createSkillsConstellationScene({
      container: document.createElement('div'),
      initialPalette: getScenePalette('dark'),
      clusters: [
        { id: 'infra', title: 'Infrastructure', skillCount: 7 },
        { id: 'net', title: 'Networking', skillCount: 7 },
        { id: 'pro', title: 'Professional', skillCount: 6 },
      ],
      getActiveClusterId: () => 'infra',
      onSelectCluster: vi.fn(),
      createRenderer: () => mockRenderer,
    });

    // Run 60 animation steps to converge camera framing for leftmost 'infra' cluster
    for (let f = 1; f <= 60; f += 1) {
      const cb = rafCallbacks.shift();
      cb?.(f * 16);
    }

    expect(latestCamera).not.toBeNull();
    expect(latestCamera!.position.z).toBeGreaterThanOrEqual(5.5);
    expect(Math.abs(latestCamera!.position.x)).toBeLessThanOrEqual(0.65);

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

    expect(pointCount).toBeGreaterThanOrEqual(2000);
    expect(shaderMaterials.length).toBeGreaterThanOrEqual(4);

    const lightPalette = getScenePalette('light');
    handle.setPalette?.(lightPalette);

    const updatedPrimary = shaderMaterials.some((mat) => {
      const u = mat.uniforms?.uPrimary?.value ?? mat.uniforms?.uColor?.value;
      return (
        u instanceof THREE.Color &&
        `#${u.getHexString()}` === lightPalette.primary
      );
    });
    const updatedSecondary = shaderMaterials.some((mat) => {
      const u = mat.uniforms?.uSecondary?.value ?? mat.uniforms?.uColor?.value;
      return (
        u instanceof THREE.Color &&
        `#${u.getHexString()}` === lightPalette.secondary
      );
    });

    expect(updatedPrimary).toBe(true);
    expect(updatedSecondary).toBe(true);
    expect(
      shaderMaterials.every((mat) => mat.blending === THREE.NormalBlending)
    ).toBe(true);

    handle.dispose();
  });
});
