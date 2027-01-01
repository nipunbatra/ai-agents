import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  server: {
    headers: { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' },
  },
  build: { outDir: '../lab', emptyOutDir: true, assetsInlineLimit: 0, license: true },
});
