import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "turf-notes",
    compatibilityDate: "2025-09-02",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/server.ts",
    workersDev: false,
    observability: {
      enabled: true,
    },
    domains: ["turf-notes.koralle-mgmg.com"],
    env: {
      API: bindings.worker({
        worker: "turf-notes-api",
      }),
    },
  },
});
