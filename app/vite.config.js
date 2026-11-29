import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: '../plugin/ui', emptyOutDir: true, chunkSizeWarningLimit: 400 },
  server: { port: 5174 },
});
