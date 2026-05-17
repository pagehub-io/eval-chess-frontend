import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 8004,
    host: '0.0.0.0',
    strictPort: true,
  },
  preview: {
    port: 8004,
    host: '0.0.0.0',
    strictPort: true,
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    emptyOutDir: true,
  },
});
