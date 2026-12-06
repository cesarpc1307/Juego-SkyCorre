import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { build } from 'vite';
import { createPwaPlugin } from '../pwa.config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const tmpOfflineDir = path.resolve(rootDir, '.tmp-offline');
const docsDir = path.resolve(rootDir, 'docs');

async function buildAll() {
  // 1. Generar carpeta docs/ lista para GitHub Pages (Deploy from branch: main /docs)
  await build({
    configFile: false,
    root: rootDir,
    base: './',
    plugins: [react(), tailwindcss(), createPwaPlugin({ devEnabled: false })],
    resolve: {
      alias: {
        '@': rootDir,
      },
    },
    build: {
      outDir: docsDir,
      emptyOutDir: true,
    },
  });

  // 2. Generar compilado IIFE en un solo bloque para SkyCorre-Local.html (funciona con doble clic file://)
  await build({
    configFile: false,
    root: rootDir,
    base: './',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': rootDir,
      },
    },
    build: {
      outDir: tmpOfflineDir,
      emptyOutDir: true,
      cssCodeSplit: false,
      assetsInlineLimit: 3 * 1024 * 1024,
      rollupOptions: {
        output: {
          format: 'iife',
          inlineDynamicImports: true,
          entryFileNames: 'bundle.js',
          assetFileNames: '[name][extname]',
        },
      },
    },
  });

  const cssPath = path.join(tmpOfflineDir, 'style.css');
  const altCssFiles = fs
    .readdirSync(tmpOfflineDir)
    .filter((f) => f.endsWith('.css'))
    .map((f) => path.join(tmpOfflineDir, f));
  const resolvedCssPath = fs.existsSync(cssPath) ? cssPath : altCssFiles[0];

  const jsPath = path.join(tmpOfflineDir, 'bundle.js');
  const faviconPath = path.join(rootDir, 'public', 'favicon.svg');

  const cssCode = resolvedCssPath ? fs.readFileSync(resolvedCssPath, 'utf8') : '';
  const jsCode = fs.readFileSync(jsPath, 'utf8').replace(/<\/script/gi, '<\\/script');
  const faviconBase64 = fs.existsSync(faviconPath)
    ? fs.readFileSync(faviconPath).toString('base64')
    : '';

  const offlineHtml = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="theme-color" content="#0f172a" />
    ${
      faviconBase64
        ? `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${faviconBase64}" />`
        : ''
    }
    <title>Sky Corre — Aventura de Sky y su Manada</title>
    <meta name="description" content="Juego arcade tipo Snake protagonizado por Sky, una French Poodle blanca, y sus amigos perritos en un jardín soleado, un parque de diversiones y una playa." />
    <style>${cssCode}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>${jsCode}</script>
  </body>
</html>
`;

  fs.writeFileSync(path.join(rootDir, 'SkyCorre-Local.html'), offlineHtml, 'utf8');
  fs.rmSync(tmpOfflineDir, { recursive: true, force: true });

  console.log('Generados correctamente: docs/ y SkyCorre-Local.html');
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
