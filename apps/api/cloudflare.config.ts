import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "turf-notes-api",
    compatibilityDate: "2025-09-02",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/index.ts",
    workersDev: false,
    previewUrls: false,
    observability: {
      enabled: true,
    },
    env: {
      TURSO_CONNECTION_URL: bindings.secret(),
      TURSO_AUTH_TOKEN: bindings.secret(),
      BETTER_AUTH_SECRET: bindings.secret(),
      BETTER_AUTH_URL: bindings.secret(),
    },
  },
});
