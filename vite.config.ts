import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 8004,
    host: true,
  },
  preview: {
    port: 8004,
    host: true,
  },
  test: {
    environment: "jsdom",
  },
});
