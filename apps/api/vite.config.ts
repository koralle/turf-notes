import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig, lazyPlugins } from "vite-plus";

const buildInputs = [
  { auto: true },
  "!.cloudflare",
  "!.cloudflare/**",
  // web と同時に build が走るので、web の出力を入力に数えない。
  "!../web/.cloudflare",
  "!../web/.cloudflare/**",
  "!../web/.tanstack",
  "!../web/.tanstack/**",
  "!../web/.vitest",
  "!../web/.vitest/**",
  "!../web/dist",
  "!../web/dist/**",
  "!../web/storybook-static",
  "!../web/storybook-static/**",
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
