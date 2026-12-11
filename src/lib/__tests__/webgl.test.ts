import { describe, expect, it } from 'vitest';
import { getScenePalette, isWebGLAvailable } from '@/lib/webgl';

describe('webgl utilities', () => {
  it('returns dark and light scene palettes aligned with theme tokens', () => {
    const darkPalette = getScenePalette('dark');
    expect(darkPalette.isDark).toBe(true);
    expect(darkPalette.primary).toBe('#22d3ee');
    expect(darkPalette.secondary).toBe('#818cf8');

    const lightPalette = getScenePalette('light');
    expect(lightPalette.isDark).toBe(false);
    expect(lightPalette.primary).toBe('#0e7490');
    expect(lightPalette.secondary).toBe('#4f46e5');
  });

  it('returns false cleanly for isWebGLAvailable in jsdom without throwing', () => {
    expect(isWebGLAvailable()).toBe(false);
  });
});
