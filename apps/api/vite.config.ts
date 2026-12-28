import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig, lazyPlugins } from "vite-plus";

const buildInputs = [
  { auto: true },
  "!.cloudflare",
  "!.cloudflare/**",
  "!.tanstack",
  "!.tanstack/**",
  "!.vitest",
  "!.vitest/**",
  "!dist",
  "!dist/**",
];

export default defineConfig({
  plugins: lazyPlugins(() => [cloudflare()]),
  run: {
    tasks: {
      build: {
        cache: {
          input: buildInputs,
          output: [".cloudflare/**"],
        },
        command: "cf build --quiet",
      },
    },
  },
  server: { port: 8787 },
});
