import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider, useTheme } from '@/components/providers/ThemeProvider';
import * as webglModule from '@/lib/webgl';
import { Scene3DCanvas, type SceneMountFn } from '@/components/three/Scene3DCanvas';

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

  it('memoizes isWebGLAvailable probe across re-renders', () => {
    const spy = vi.spyOn(webglModule, 'isWebGLAvailable').mockReturnValue(true);
    const mountScene: SceneMountFn = vi.fn(() => ({ dispose: vi.fn() }));

    const { rerender } = render(
      <Scene3DCanvas
        ariaLabel="Scene A"
        mountScene={mountScene}
        fallback={<div data-testid="scene-fallback">Fallback</div>}
      />
    );

    rerender(
      <Scene3DCanvas
        ariaLabel="Scene B"
        mountScene={mountScene}
        fallback={<div data-testid="scene-fallback">Fallback</div>}
      />
    );

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('passes the latest theme palette when mountScene runs after a theme change', () => {
    vi.spyOn(webglModule, 'isWebGLAvailable').mockReturnValue(true);
    const mountA: SceneMountFn = vi.fn(() => ({ dispose: vi.fn() }));
    const mountB: SceneMountFn = vi.fn(() => ({ dispose: vi.fn() }));

    function Harness({ mountFn }: { mountFn: SceneMountFn }) {
      const { setTheme } = useTheme();
      return (
        <>
          <button type="button" onClick={() => setTheme('light')}>
            To Light
          </button>
          <Scene3DCanvas
            ariaLabel="Theme Scene"
            mountScene={mountFn}
            fallback={<div>Fallback</div>}
          />
        </>
      );
    }

    const { rerender } = render(
      <ThemeProvider>
        <Harness mountFn={mountA} />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'To Light' }));

    rerender(
      <ThemeProvider>
        <Harness mountFn={mountB} />
      </ThemeProvider>
    );

    expect(mountB).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      expect.objectContaining({ isDark: false, primary: '#0e7490' })
    );
  });

  it('transitions to fallback and disposes cleanly on webglcontextlost', () => {
    vi.spyOn(webglModule, 'isWebGLAvailable').mockReturnValue(true);
    const dispose = vi.fn();
    let mountedCanvas: HTMLCanvasElement | null = null;

    const mountScene: SceneMountFn = (container) => {
      mountedCanvas = document.createElement('canvas');
      container.appendChild(mountedCanvas);
      return { dispose };
    };

    render(
      <Scene3DCanvas
        ariaLabel="Context Loss Scene"
        mountScene={mountScene}
        fallback={<div data-testid="scene-fallback">Fallback</div>}
      />
    );

    expect(mountedCanvas).not.toBeNull();
    const event = new Event('webglcontextlost', { cancelable: true });
    act(() => {
      mountedCanvas!.dispatchEvent(event);
    });

    expect(event.defaultPrevented).toBe(true);
    expect(dispose).toHaveBeenCalled();
    expect(screen.getByTestId('scene-fallback')).toBeInTheDocument();
  });
});
