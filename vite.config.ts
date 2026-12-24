import { defineConfig } from 'vite';
// Relative paths let the built game run from any folder.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 2000, modulePreload: false } });
