import { defineConfig } from 'vite';

// Pure-frontend chess app. Dev and preview both bind 0.0.0.0:8004 so the
// pagehub-browser grader (and docker) can reach it. strictPort means we fail
// loudly rather than silently drifting to another port.
export default defineConfig({
  server: {
    host: true,
    port: 8004,
    strictPort: true,
  },
  preview: {
    host: true,
    port: 8004,
    strictPort: true,
  },
});
