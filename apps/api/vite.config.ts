import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [cloudflare()],
  server: {
    // web の SSR が Service Binding 経由で Host: turf-notes-api を送るため許可する。
    allowedHosts: ["turf-notes-api"],
  },
});
