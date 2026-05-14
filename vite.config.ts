/// <reference types="vitest" />
import { defineConfig, type Plugin } from "vite";
import type { IncomingMessage, ServerResponse } from "node:http";

function healthPlugin(): Plugin {
  const handler = (_req: IncomingMessage, res: ServerResponse): void => {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ status: "ok" }));
  };
  return {
    name: "health-endpoint",
    configureServer(server) {
      server.middlewares.use("/health", handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use("/health", handler);
    },
  };
}

export default defineConfig({
  plugins: [healthPlugin()],
  server: {
    host: "0.0.0.0",
    port: 8004,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 8004,
    strictPort: true,
    allowedHosts: true,
  },
  test: {
    environment: "happy-dom",
    include: ["tests/**/*.test.ts"],
  },
});
