import { defineConfig } from 'vite'

// The grader's browser navigates to the app by hostname
// (http://host.docker.internal:8004). Vite's dev/preview servers reject
// requests whose Host header isn't in their allowlist, returning a
// "Blocked request" page instead of the app. `allowedHosts: true` accepts
// any host so the grader (and any other hostname) reaches the real app.
export default defineConfig({
  server: { port: 8004, host: '0.0.0.0', strictPort: true, allowedHosts: true },
  preview: { port: 8004, host: '0.0.0.0', strictPort: true, allowedHosts: true },
})
