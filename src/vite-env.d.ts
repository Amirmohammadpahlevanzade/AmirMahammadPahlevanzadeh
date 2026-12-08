/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string;
  readonly VITE_CONTACT_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module 'virtual:public-assets' {
  export const publicAssets: ReadonlySet<string>;
  export function hasPublicAsset(publicPath: string): boolean;
}
