import { hasPublicAsset } from 'virtual:public-assets';

/**
 * Checks against the Vite-indexed `public/` manifest whether an optional asset path exists.
 * Prevents broken image slots and 404 console errors when optional assets
 * (profile photo, certificate scans) have not yet been added.
 */
export function publicAssetExists(publicPath: string | undefined): boolean {
  if (!publicPath || !publicPath.startsWith('/')) {
    return false;
  }

  const segments = publicPath.split('/').filter((segment) => segment.length > 0);
  if (segments.some((segment) => segment === '.' || segment === '..')) {
    return false;
  }

  const normalized = `/${segments.join('/')}`;
  return hasPublicAsset(normalized);
}
