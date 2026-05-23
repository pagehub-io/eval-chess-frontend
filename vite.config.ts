import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    port: 8004,
    host: '0.0.0.0',
    strictPort: true,
    cors: true,
    hmr: false,
    allowedHosts: true
  },
  preview: {
    port: 8004,
    host: '0.0.0.0',
    strictPort: true,
    cors: true,
    allowedHosts: true
  }
})
