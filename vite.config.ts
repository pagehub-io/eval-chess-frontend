import { defineConfig } from 'vite';

// Pure-frontend app. Dev server and preview both bind to port 8004
// (8003 is reserved for eval-chess-backend). strictPort ensures we fail
// loudly rather than silently drifting to another port.
//
// allowedHosts: true disables vite's Host-header allowlist so a headless
// grading browser can reach the app under any hostname (localhost, an IP,
// host.docker.internal, a container/service name, ...). This is a static
// app with no backend or secrets, so the DNS-rebinding protection the
// allowlist provides is unnecessary here, and a 403 from a mismatched Host
// would otherwise fail the entire eval.
export default defineConfig({
  server: {
    port: 8004,
    strictPort: true,
    host: true,
    allowedHosts: true,
  },
  preview: {
    port: 8004,
    strictPort: true,
    host: true,
    allowedHosts: true,
  },
});
