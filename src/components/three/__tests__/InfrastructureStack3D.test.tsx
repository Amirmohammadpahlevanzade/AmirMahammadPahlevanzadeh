import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createInfrastructureStackScene } from '@/components/three/InfrastructureStack3D';
import { getScenePalette } from '@/lib/webgl';

describe('InfrastructureStack3D shader scene', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('builds 3 GLSL SDF shader plates ordered L1->L2->L3 top-to-bottom and 4 fiber conduits', () => {
    const container = document.createElement('div');
    const fakeCanvas = document.createElement('canvas');
    vi.spyOn(fakeCanvas, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 400,
      bottom: 400,
      width: 400,
      height: 400,
      toJSON: () => ({}),
    } as DOMRect);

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

    const onSelectLayer = vi.fn();
    const onHoverLayer = vi.fn();
    let activeId: string | null = null;

    const handle = createInfrastructureStackScene({
      container,
      initialPalette: getScenePalette('dark'),
      layers: [
        { id: 'infra', title: 'Infrastructure & Systems', code: 'L1', skillCount: 7 },
        { id: 'net', title: 'Networking & Support', code: 'L2', skillCount: 7 },
        { id: 'pro', title: 'Professional', code: 'L3', skillCount: 6 },
      ],
      getActiveLayerId: () => activeId,
      onSelectLayer: (id) => {
        activeId = id;
        onSelectLayer(id);
      },
      onHoverLayer,
      createRenderer: () => mockRenderer,
    });

    expect(container.contains(fakeCanvas)).toBe(true);

    const scene = createdScenes[0];
    expect(scene).toBeDefined();

    const plateYs: number[] = [];
    const shaderMaterials: THREE.ShaderMaterial[] = [];
    let conduitLines = 0;

    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.ShaderMaterial) {
        plateYs.push(obj.position.y);
        shaderMaterials.push(obj.material);
      } else if (obj instanceof THREE.Line && obj.material instanceof THREE.ShaderMaterial) {
        conduitLines += 1;
        shaderMaterials.push(obj.material);
      }
    });

    expect(plateYs).toHaveLength(3);
    expect(plateYs[0]).toBeGreaterThan(plateYs[1]);
    expect(plateYs[1]).toBeGreaterThan(plateYs[2]);
    expect(conduitLines).toBe(4);
    expect(shaderMaterials.length).toBeGreaterThanOrEqual(7);

    // Light mode switches to NormalBlending cleanly
    const initialVersions = shaderMaterials.map((m) => m.version);
    const lightPalette = getScenePalette('light');
    handle.setPalette?.(lightPalette);

    expect(
      shaderMaterials.every((mat) => mat.blending === THREE.NormalBlending)
    ).toBe(true);
    expect(
      shaderMaterials.every((mat, idx) => mat.version > initialVersions[idx])
    ).toBe(true);

    const updatedPrimary = shaderMaterials.some((mat) => {
      const u = mat.uniforms?.uPrimary?.value;
      return u instanceof THREE.Color && `#${u.getHexString()}` === lightPalette.primary;
    });
    expect(updatedPrimary).toBe(true);

    // Raycasted hover, click selection, and pointerleave reset
    const targetPlate = scene.getObjectByProperty('type', 'Mesh') as THREE.Mesh;
    const intersectSpy = vi
      .spyOn(THREE.Raycaster.prototype, 'intersectObjects')
      .mockReturnValue([{ object: targetPlate, distance: 1, point: new THREE.Vector3() } as THREE.Intersection]);

    fakeCanvas.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 200, clientY: 160 })
    );
    expect(onHoverLayer).toHaveBeenLastCalledWith('infra');
    expect(fakeCanvas.style.cursor).toBe('pointer');

    fakeCanvas.dispatchEvent(
      new MouseEvent('click', { clientX: 200, clientY: 160 })
    );
    expect(onSelectLayer).toHaveBeenCalledWith('infra');

    fakeCanvas.dispatchEvent(new MouseEvent('pointerleave'));
    expect(onHoverLayer).toHaveBeenLastCalledWith(null);
    expect(fakeCanvas.style.cursor).toBe('default');
    intersectSpy.mockRestore();

    // Pause / resume & clean canvas removal on dispose
    handle.setActive?.(false);
    handle.setActive?.(true);
    handle.dispose();
    expect(mockRenderer.dispose).toHaveBeenCalled();
    expect(container.contains(fakeCanvas)).toBe(false);
  });
});
