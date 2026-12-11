import * as React from 'react';
import { useReducedMotion } from 'motion/react';
import { useOptionalTheme } from '@/components/providers/ThemeProvider';
import {
  getScenePalette,
  isWebGLAvailable,
  type ScenePalette,
} from '@/lib/webgl';
import { cn } from '@/lib/utils';

export interface Scene3DHandle {
  setPalette?: (palette: ScenePalette) => void;
  setActive?: (active: boolean) => void;
  dispose: () => void;
}

export type SceneMountFn = (
  container: HTMLElement,
  initialPalette: ScenePalette
) => Scene3DHandle;

interface Scene3DCanvasProps {
  ariaLabel: string;
  className?: string;
  mountScene: SceneMountFn;
  fallback: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function Scene3DCanvasInner({
  ariaLabel,
  className,
  mountScene,
  fallback,
}: Scene3DCanvasProps) {
  const { theme } = useOptionalTheme();
  const motionReduced = Boolean(useReducedMotion());
  const mediaReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prefersReducedMotion = motionReduced || mediaReduced;
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const handleRef = React.useRef<Scene3DHandle | null>(null);
  const latestThemeRef = React.useRef(theme);
  const [failed, setFailed] = React.useState(false);

  const webglSupported = React.useMemo(() => isWebGLAvailable(), []);
  const canRenderWebGL = !prefersReducedMotion && webglSupported;

  React.useEffect(() => {
    latestThemeRef.current = theme;
    handleRef.current?.setPalette?.(getScenePalette(theme));
  }, [theme]);

  React.useEffect(() => {
    if (!canRenderWebGL || failed) {
      return;
    }

    const container = containerRef.current;
    if (!container) {
      return;
    }

    let disposed = false;
    let observer: IntersectionObserver | null = null;
    let canvasEl: HTMLCanvasElement | null = null;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (disposed) return;
      disposed = true;
      observer?.disconnect();
      handleRef.current?.dispose();
      handleRef.current = null;
      setFailed(true);
    };

    try {
      const handle = mountScene(
        container,
        getScenePalette(latestThemeRef.current)
      );
      if (disposed) {
        handle.dispose();
        return;
      }

      handleRef.current = handle;
      canvasEl = container.querySelector('canvas');
      canvasEl?.addEventListener('webglcontextlost', handleContextLost);

      if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          (entries) => {
            const visible = entries.some((entry) => entry.isIntersecting);
            handleRef.current?.setActive?.(visible);
          },
          { rootMargin: '200px 0px' }
        );
        observer.observe(container);
      } else {
        handle.setActive?.(true);
      }
    } catch {
      queueMicrotask(() => {
        if (!disposed) {
          setFailed(true);
        }
      });
    }

    return () => {
      disposed = true;
      canvasEl?.removeEventListener('webglcontextlost', handleContextLost);
      observer?.disconnect();
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, [canRenderWebGL, failed, mountScene]);

  if (!canRenderWebGL || failed) {
    return (
      <div
        key="fallback"
        role="img"
        aria-label={ariaLabel}
        className={cn('relative', className)}
      >
        {fallback}
      </div>
    );
  }

  return (
    <div
      key="canvas"
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={cn('relative overflow-hidden', className)}
    />
  );
}

/**
 * Shared WebGL lifecycle container: gates on WebGL capability and reduced-motion,
 * pauses offscreen rendering via IntersectionObserver, syncs theme palette updates,
 * and catches runtime initialization errors behind a fallback boundary.
 */
export function Scene3DCanvas(props: Scene3DCanvasProps) {
  return (
    <CanvasErrorBoundary fallback={props.fallback}>
      <Scene3DCanvasInner {...props} />
    </CanvasErrorBoundary>
  );
}
