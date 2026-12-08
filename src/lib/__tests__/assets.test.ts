import { describe, expect, it, vi } from 'vitest';

vi.mock('virtual:public-assets', () => {
  const assets = new Set(['/images/profile.jpg', '/certs/ccna.png']);
  return {
    publicAssets: assets,
    hasPublicAsset: (publicPath: string) => assets.has(publicPath),
  };
});

import { publicAssetExists } from '@/lib/assets';

describe('publicAssetExists', () => {
  it('returns false for undefined, empty string, or non-leading-slash path', () => {
    expect(publicAssetExists(undefined)).toBe(false);
    expect(publicAssetExists('')).toBe(false);
    expect(publicAssetExists('images/profile.jpg')).toBe(false);
  });

  it('returns false for path traversal attempts', () => {
    expect(publicAssetExists('/../package.json')).toBe(false);
    expect(publicAssetExists('/images/../../secret.txt')).toBe(false);
  });

  it('returns true for registered public assets and false for missing ones', () => {
    expect(publicAssetExists('/images/profile.jpg')).toBe(true);
    expect(publicAssetExists('/certs/ccna.png')).toBe(true);
    expect(publicAssetExists('/certs/nonexistent.png')).toBe(false);
  });
});
