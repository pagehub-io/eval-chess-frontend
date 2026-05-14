import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 8004,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 8004,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
