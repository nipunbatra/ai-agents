import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: { outDir: '../lab', emptyOutDir: true, assetsInlineLimit: 0, license: true },
});
