import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createSkillsConstellationScene } from '@/components/three/SkillsConstellation3D';
import { getScenePalette } from '@/lib/webgl';

describe('SkillsConstellation3D palette sync', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('updates both hub and satellite materials when setPalette switches dark to light', () => {
    const fakeCanvas = document.createElement('canvas');
    const createdScenes: THREE.Scene[] = [];

    const mockRenderer = {
      domElement: fakeCanvas,
      setPixelRatio: vi.fn(),
      setSize: vi.fn(),
      render: vi.fn((scene: THREE.Scene) => {
        if (!createdScenes.includes(scene)) {
          createdScenes.push(scene);
        }
      }),
      dispose: vi.fn(),
    } as unknown as THREE.WebGLRenderer;

    const handle = createSkillsConstellationScene({
      container: document.createElement('div'),
      initialPalette: getScenePalette('dark'),
      clusters: [
        { id: 'infra', title: 'Infrastructure', skillCount: 4 },
        { id: 'net', title: 'Networking', skillCount: 4 },
        { id: 'pro', title: 'Professional', skillCount: 4 },
      ],
      getActiveClusterId: () => null,
      onSelectCluster: vi.fn(),
      createRenderer: () => mockRenderer,
    });

    const scene = createdScenes[0];
    expect(scene).toBeDefined();

    const lightPalette = getScenePalette('light');
    handle.setPalette?.(lightPalette);

    const pointsAndSatMats: THREE.MeshBasicMaterial[] = [];
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshBasicMaterial) {
        pointsAndSatMats.push(obj.material);
      }
    });

    expect(pointsAndSatMats.length).toBeGreaterThan(0);
    const hexes = pointsAndSatMats.map((m) => `#${m.color.getHexString()}`);
    expect(hexes).toContain(lightPalette.primary);
    expect(hexes).toContain(lightPalette.secondary);

    handle.dispose();
  });
});
