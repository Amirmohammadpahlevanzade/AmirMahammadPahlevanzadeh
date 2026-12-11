import type { Theme } from '@/components/providers/ThemeProvider';

export interface ScenePalette {
  primary: string;
  secondary: string;
  surface: string;
  grid: string;
  text: string;
  isDark: boolean;
}

const DARK_PALETTE: ScenePalette = {
  primary: '#22d3ee',
  secondary: '#818cf8',
  surface: '#0c1322',
  grid: '#1e293b',
  text: '#f1f5f9',
  isDark: true,
};

const LIGHT_PALETTE: ScenePalette = {
  primary: '#0e7490',
  secondary: '#4f46e5',
  surface: '#ffffff',
  grid: '#cbd5e1',
  text: '#0f172a',
  isDark: false,
};

/**
 * Safely probes WebGL2 / WebGL1 support without throwing in SSR or headless test environments.
 */
export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl2 =
      typeof window.WebGL2RenderingContext !== 'undefined'
        ? canvas.getContext('webgl2')
        : null;
    if (gl2) {
      gl2.getExtension?.('WEBGL_lose_context')?.loseContext();
      return true;
    }
    const gl1 =
      typeof window.WebGLRenderingContext !== 'undefined'
        ? canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
        : null;
    if (gl1) {
      (gl1 as WebGLRenderingContext).getExtension?.('WEBGL_lose_context')?.loseContext();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Returns synchronized Three.js scene colors matching the active portfolio theme tokens.
 */
export function getScenePalette(theme: Theme): ScenePalette {
  return theme === 'light' ? LIGHT_PALETTE : DARK_PALETTE;
}
