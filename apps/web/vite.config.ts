import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const apiRoot = path.resolve(import.meta.dirname, "../api");

/** `apps/api/.dev.vars` を読む。auxiliary worker には vars を明示的に渡す必要がある。 */
const readApiDevVars = (): Record<string, string> => {
  try {
    const text = readFileSync(path.join(apiRoot, ".dev.vars"), "utf-8");

    return Object.fromEntries(
      text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && !line.startsWith("#"))
        .map((line) => {
          const separator = line.indexOf("=");

          return [
            line.slice(0, separator).trim(),
            line.slice(separator + 1).trim(),
          ] as const;
        })
    );
  } catch {
    return {};
  }
};

const devServerPort = 3000;
const devServerUrl = `http://localhost:${devServerPort}`;
const apiDevVarsFile = path.join(apiRoot, ".dev.vars");

const isAuthUrlLine = (line: string): boolean =>
  line.startsWith("BETTER_AUTH_URL=");

/**
 * `apps/api/.dev.vars` の 1 行だけを差し替える。
 * このファイルの値は plugin が `config.vars` より優先して読むため、
 * `BETTER_AUTH_URL` を合わせるにはファイル側を書き換えるしかない。
 */
const syncApiAuthUrl = (url: string): void => {
  if (!existsSync(apiDevVarsFile)) {
    copyFileSync(`${apiDevVarsFile}.example`, apiDevVarsFile);
  }

  const lines = readFileSync(apiDevVarsFile, "utf-8").split("\n");

  const replaced = lines.map((line) =>
    isAuthUrlLine(line) ? `BETTER_AUTH_URL=${url}` : line
  );

  const updated = lines.some(isAuthUrlLine)
    ? replaced
    : [...replaced, `BETTER_AUTH_URL=${url}`];

  writeFileSync(apiDevVarsFile, updated.join("\n"));
};

/**
 * `vite dev` で turf-notes-api を auxiliary worker として同時に起動し、
 * `env.API` の Service Binding を本物の API に繋ぐ。
 */
const apiAuxiliaryWorker = () => ({
  config: { vars: readApiDevVars() },
  configPath: path.join(apiRoot, "wrangler.jsonc"),
});

export default defineConfig(({ command }) => {
  if (command === "serve") {
    syncApiAuthUrl(process.env["PORTLESS_URL"] ?? devServerUrl);
  }

  // build では API を同梱しない（apps/api から別にデプロイする）。
  const cloudflarePlugin =
    command === "serve"
      ? cloudflare({
          auxiliaryWorkers: [apiAuxiliaryWorker()],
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
    server: {
      // Portless 経由のときは portless が `--port` を渡すので、そちらが優先される。
      // `PORTLESS=0 pnpm dev` では 3000 で待ち受ける（別ポートへ黙って逃げると
      // `BETTER_AUTH_URL` とズレるため）。
      port: devServerPort,
      strictPort: true,
    },
  };
});
