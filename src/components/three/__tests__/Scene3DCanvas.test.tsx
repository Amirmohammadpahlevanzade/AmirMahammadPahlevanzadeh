import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import * as webglModule from '@/lib/webgl';
import { Scene3DCanvas } from '@/components/three/Scene3DCanvas';

describe('Scene3DCanvas', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  it('renders fallback when WebGL is unavailable and skips mountScene', () => {
    vi.spyOn(webglModule, 'isWebGLAvailable').mockReturnValue(false);
    const mountScene = vi.fn();

    render(
      <Scene3DCanvas
        ariaLabel="Test 3D scene"
        mountScene={mountScene}
        fallback={<div data-testid="scene-fallback">Fallback</div>}
      />
    );

    expect(screen.getByTestId('scene-fallback')).toBeInTheDocument();
    expect(mountScene).not.toHaveBeenCalled();
  });

  it('renders fallback when mountScene throws during WebGL initialization', async () => {
    vi.spyOn(webglModule, 'isWebGLAvailable').mockReturnValue(true);
    const mountScene = vi.fn(() => {
      throw new Error('WebGL context lost');
    });

    render(
      <Scene3DCanvas
        ariaLabel="Test 3D scene"
        mountScene={mountScene}
        fallback={<div data-testid="scene-fallback">Fallback</div>}
      />
    );

    expect(await screen.findByTestId('scene-fallback')).toBeInTheDocument();
  });

  it('renders fallback when prefers-reduced-motion is enabled even if WebGL is available', () => {
    vi.spyOn(webglModule, 'isWebGLAvailable').mockReturnValue(true);
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    const mountScene = vi.fn();

    render(
      <Scene3DCanvas
        ariaLabel="Test 3D scene"
        mountScene={mountScene}
        fallback={<div data-testid="scene-fallback">Fallback</div>}
      />
    );

    expect(screen.getByTestId('scene-fallback')).toBeInTheDocument();
    expect(mountScene).not.toHaveBeenCalled();
  });
});
