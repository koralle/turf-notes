import path from "node:path";

import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * `vite dev` のときだけ turf-notes-api を auxiliary worker として同居させ、
 * `env.API` の Service Binding を本物の API に繋ぐ（api の `.dev.vars` は
 * plugin が読む）。`vite build` では API を同梱しない（apps/api から別にデプロイする）。
 */
export default defineConfig(({ command }) => {
  const cloudflarePlugin =
    command === "serve"
      ? cloudflare({
          auxiliaryWorkers: [
            {
              configPath: path.resolve(
                import.meta.dirname,
                "../api/wrangler.jsonc"
              ),
            },
          ],
          viteEnvironment: { name: "ssr" },
        })
      : cloudflare({ viteEnvironment: { name: "ssr" } });

  return {
    plugins: [
      cloudflarePlugin,
      tanstackStart({
        router: { routeFileIgnorePattern: String.raw`\.stories\.(ts|tsx)$` },
      }),
      viteReact(),
    ],
    resolve: {
      alias: {
        "styled-system": path.resolve(import.meta.dirname, "styled-system"),
      },
    },
  };
});
