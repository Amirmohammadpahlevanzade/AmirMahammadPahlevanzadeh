import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import {
  createContactSignalScene,
  type SignalActivityState,
} from '@/components/three/ContactSignal3D';
import { getScenePalette } from '@/lib/webgl';

describe('ContactSignal3D shader scene', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('builds layered GLSL signal ribbons and particle stream and syncs uniforms on setPalette', () => {
    const fakeCanvas = document.createElement('canvas');
    const createdScenes: THREE.Scene[] = [];
    let activity: SignalActivityState = 'idle';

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

    const handle = createContactSignalScene({
      container: document.createElement('div'),
      initialPalette: getScenePalette('dark'),
      getActivityState: () => activity,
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
        (obj instanceof THREE.Mesh || obj instanceof THREE.Points) &&
        obj.material instanceof THREE.ShaderMaterial
      ) {
        shaderMaterials.push(obj.material);
      }
    });

    expect(pointCount).toBeGreaterThanOrEqual(250);
    expect(shaderMaterials.length).toBeGreaterThanOrEqual(4);

    activity = 'typing';
    const lightPalette = getScenePalette('light');
    handle.setPalette?.(lightPalette);

    const hasLightPrimary = shaderMaterials.some((mat) => {
      const u = mat.uniforms?.uPrimary?.value;
      return (
        u instanceof THREE.Color &&
        `#${u.getHexString()}` === lightPalette.primary
      );
    });
    const hasLightSecondary = shaderMaterials.some((mat) => {
      const u = mat.uniforms?.uSecondary?.value;
      return (
        u instanceof THREE.Color &&
        `#${u.getHexString()}` === lightPalette.secondary
      );
    });

    expect(hasLightPrimary).toBe(true);
    expect(hasLightSecondary).toBe(true);
    expect(
      shaderMaterials.every((mat) => mat.blending === THREE.NormalBlending)
    ).toBe(true);

    const ribbonShaders = shaderMaterials.filter((mat) =>
      mat.fragmentShader.includes('edgeMask')
    );
    expect(ribbonShaders.length).toBe(3);
    expect(
      ribbonShaders.every((mat) => mat.fragmentShader.includes('smoothstep(1.0'))
    ).toBe(true);

    const streamShaders = shaderMaterials.filter((mat) =>
      mat.vertexShader.includes('shiftedX')
    );
    expect(streamShaders.length).toBe(1);
    expect(streamShaders[0].vertexShader).toContain('smoothstep(3.1');

    handle.dispose();
  });
});
