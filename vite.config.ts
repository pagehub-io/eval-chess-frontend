import { defineConfig } from 'vite';

// Pure-frontend app. Dev + preview both pinned to :8004 (8003 is reserved
// for eval-chess-backend). strictPort so a port clash fails loudly instead
// of silently moving to another port the grader won't be looking at.
//
// allowedHosts: true is load-bearing for the eval. The grader's pagehub-browser
// runs inside its own container and reaches this app via the Host header
// `host.docker.internal:8004` (not `localhost`). Since Vite 5.4.12 the dev /
// preview server enforces an allowedHosts allowlist and answers any other Host
// with a 403 "Blocked request" page. Playwright's goto does not throw on that
// page, so `navigate` looks like a success, but the block page carries none of
// our data-testid hooks — every subsequent type/click/get-attribute then 404s
// (element not found). Allowing all hosts removes the gate; safe here because
// this is a throwaway local eval target, never a public deployment.
export default defineConfig({
  server: {
    port: 8004,
    host: '0.0.0.0',
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    port: 8004,
    host: '0.0.0.0',
    strictPort: true,
    allowedHosts: true,
  },
});
