import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function collectDistFiles(rootDir: string, currentDir = rootDir): string[] {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectDistFiles(rootDir, full));
    } else if (
      entry.name !== 'ota-manifest.json' &&
      !entry.name.startsWith('sw.js') &&
      !entry.name.startsWith('workbox-')
    ) {
      files.push(path.relative(rootDir, full).replace(/\\/g, '/'));
    }
  }
  return files.sort();
}

function otaManifestPlugin(): Plugin {
  return {
    name: 'earthkitchen-ota-manifest',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;
      const pkg = JSON.parse(
        fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'),
      ) as { version: string };
      const relFiles = collectDistFiles(distDir);
      const files = relFiles.map((rel) => {
        const buf = fs.readFileSync(path.join(distDir, rel));
        const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
        return { path: rel, sha256 };
      });
      const manifest = {
        version: pkg.version,
        minNativeVersionCode: 8,
        builtAt: new Date().toISOString(),
        baseUrl: 'https://student-cybrarians.github.io/earth-kitchen/',
        files,
      };
      fs.writeFileSync(
        path.join(distDir, 'ota-manifest.json'),
        JSON.stringify(manifest, null, 2),
      );
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'EarthKitchen — Global & Indian Culinary Studio',
        short_name: 'EarthKitchen',
        description:
          'Step-by-step dishes from every continent, country & state with Indian N/S/E/W focus, Protein/Carbs/Mix toggles, and Gemini Live camera coaching.',
        theme_color: '#0c0a09',
        background_color: '#0c0a09',
        display: 'standalone',
        icons: [
          {
            src: 'favicon.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
          },
          {
            src: 'favicon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
      },
    }),
    otaManifestPlugin(),
  ],
});
