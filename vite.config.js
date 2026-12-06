import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MP_ASSETS_DIR = path.resolve(__dirname, '../miniprogram/assets');

const MIME_MAP = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif'
};

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function miniprogramAssetsPlugin() {
  return {
    name: 'miniprogram-assets-bridge',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        if (!urlPath.startsWith('/assets/brands/') && !urlPath.startsWith('/assets/products/')) {
          return next();
        }
        const rel = decodeURIComponent(urlPath.replace(/^\/assets\//, ''));
        const resolved = path.normalize(path.join(MP_ASSETS_DIR, rel));
        if (!resolved.startsWith(MP_ASSETS_DIR)) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }
        if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
          const ext = path.extname(resolved).toLowerCase();
          res.setHeader('Content-Type', MIME_MAP[ext] || 'application/octet-stream');
          res.setHeader('Cache-Control', 'public, max-age=3600');
          fs.createReadStream(resolved).pipe(res);
          return;
        }
        next();
      });
    },
    closeBundle() {
      const distAssets = path.resolve(__dirname, 'dist/assets');
      copyDirRecursive(path.join(MP_ASSETS_DIR, 'brands'), path.join(distAssets, 'brands'));
      copyDirRecursive(path.join(MP_ASSETS_DIR, 'products'), path.join(distAssets, 'products'));
      const nojekyllPath = path.resolve(__dirname, 'dist/.nojekyll');
      fs.writeFileSync(nojekyllPath, '', 'utf8');
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), miniprogramAssetsPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5178
  }
});
