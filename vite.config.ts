import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_ASSETS_VIRTUAL_ID = 'virtual:public-assets';
const RESOLVED_PUBLIC_ASSETS_ID = `\0${PUBLIC_ASSETS_VIRTUAL_ID}`;

function collectPublicAssetPaths(dir: string, baseDir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }

  const paths: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      paths.push(...collectPublicAssetPaths(fullPath, baseDir));
    } else if (entry.isFile()) {
      const relative = path.relative(baseDir, fullPath).split(path.sep).join('/');
      paths.push(`/${relative}`);
    }
  }
  return paths.sort();
}

export function publicAssetsPlugin(
  publicDir = path.resolve(__dirname, 'public')
): Plugin {
  return {
    name: 'virtual-public-assets',
    resolveId(id) {
      if (id === PUBLIC_ASSETS_VIRTUAL_ID) {
        return RESOLVED_PUBLIC_ASSETS_ID;
      }
      return null;
    },
    load(id) {
      if (id !== RESOLVED_PUBLIC_ASSETS_ID) {
        return null;
      }
      const files = collectPublicAssetPaths(publicDir, publicDir);
      return [
        `export const publicAssets = new Set(${JSON.stringify(files)});`,
        `export function hasPublicAsset(publicPath) { return publicAssets.has(publicPath); }`,
      ].join('\n');
    },
    configureServer(server) {
      const invalidate = (filePath: string) => {
        if (!filePath.startsWith(publicDir)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_PUBLIC_ASSETS_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }
      };
      server.watcher.on('add', invalidate);
      server.watcher.on('unlink', invalidate);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), publicAssetsPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
