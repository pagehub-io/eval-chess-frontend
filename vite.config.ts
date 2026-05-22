import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const healthPlugin = (): Plugin => ({
  name: 'eval-chess-health',
  configureServer(server) {
    server.middlewares.use('/health', (_req, res) => {
      res.statusCode = 200;
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ ok: true }));
    });
  },
  configurePreviewServer(server) {
    server.middlewares.use('/health', (_req, res) => {
      res.statusCode = 200;
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ ok: true }));
    });
  },
});

export default defineConfig({
  plugins: [healthPlugin()],
  server: {
    host: '0.0.0.0',
    port: 8004,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 8004,
    strictPort: true,
    allowedHosts: true,
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
