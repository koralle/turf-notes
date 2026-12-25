import path from "node:path";

import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import viteReact from "@vitejs/plugin-react";
import { msw } from "msw/vite";
import { defineConfig } from "vite-plus";
import {
  defineBrowserCommand,
  playwright,
} from "vite-plus/test/browser-playwright";
import type { BrowserConfigOptions } from "vite-plus/test/node";

/**
 * ブラウザプロジェクトが2つあるので instance 名を分ける。既定名だとどちらも
 * `browser (chromium)` になり、Vitest が重複プロジェクトとして起動を拒否する。
 */
const chromiumBrowser = (name: string) =>
  ({
    enabled: true,
    headless: true,
    provider: playwright({
      launchOptions: {
        args: [
          "--enable-features=DeferRendererTasksAfterInput:policy/minimal-types",
        ],
      },
    }),
    instances: [{ browser: "chromium", name }],
  }) as const satisfies BrowserConfigOptions;

const storybookConfigDir = path.join(import.meta.dirname, ".storybook");

const enableVirtualAuthenticator = defineBrowserCommand(async (context) => {
  const cdp = await context.provider.getCDPSession?.(context.sessionId);

  if (cdp === undefined) {
    throw new Error("CDP セッションを取得できません");
  }

  await cdp.send("WebAuthn.enable");

  const { authenticatorId } = await cdp.send(
    "WebAuthn.addVirtualAuthenticator",
    {
      options: {
        automaticPresenceSimulation: true,
        hasResidentKey: true,
        hasUserVerification: true,
        isUserVerified: true,
        protocol: "ctap2",
        transport: "internal",
      },
    }
  );

  return authenticatorId;
});

const removeVirtualAuthenticator = defineBrowserCommand(
  async (context, authenticatorId: string) => {
    const cdp = await context.provider.getCDPSession?.(context.sessionId);

    if (cdp === undefined) {
      throw new Error("CDP セッションを取得できません");
    }

    await cdp.send("WebAuthn.removeVirtualAuthenticator", { authenticatorId });
  }
);

/** Worker テストでは TanStack Start のルートを読み込まないため、仮想モジュールは空で足りる。 */
const tanstackVirtualModules = new Map([
  ["#tanstack-router-entry", ""],
  ["#tanstack-start-entry", ""],
  ["#tanstack-start-plugin-adapters", ""],
  [
    "#tanstack-start-server-fn-resolver",
    "export const getServerFnById = () => undefined;",
  ],
  [
    "tanstack-start-manifest:v",
    "export const tsrStartManifest = () => ({ routes: {} });",
  ],
]);

const tanstackVirtualStub = {
  enforce: "pre" as const,
  load(id: string) {
    return tanstackVirtualModules.get(id.slice(1));
  },
  name: "turf-notes:worker-test-virtual-stub",
  resolveId(id: string) {
    if (tanstackVirtualModules.has(id)) {
      return `\0${id}`;
    }

    return null;
  },
};

/** Worker テストから Service Binding（env.API）で呼ばれる API の偽物。 */
const apiWorker = {
  compatibilityDate: "2025-09-02",
  compatibilityFlags: ["nodejs_compat"],
  modules: [
    {
      contents: `export default {
  async fetch(request) {
    const path = new URL(request.url).pathname;

    if (path === "/rpc/health") {
      return Response.json({ json: { ok: true } });
    }

    return Response.json({
      cookie: request.headers.get("cookie"),
      path,
    });
  },
};`,
      path: "index.js",
      type: "ESModule",
    },
  ],
  name: "turf-notes-api",
} satisfies {
  compatibilityDate: string;
  compatibilityFlags: string[];
  modules: { contents: string; path: string; type: "ESModule" }[];
  name: string;
};

export default defineConfig({
  test: {
    // CI では shard を blob に溜め、失敗は GitHub の注釈で出す。既定の
    // reporters を上書きするので、github-actions も明示的に含める。
    reporters:
      process.env.CI === "true"
        ? ["default", "github-actions", "blob"]
        : undefined,
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary", "json"],
      reportOnFailure: true,
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/mocks/**",
        "src/routeTree.gen.ts",
        "src/test-browser-setup.ts",
        "src/types.d.ts",
        "**/*.test.{ts,tsx}",
        "**/*.stories.tsx",
      ],
      // 100% を「報告」で終わらせず、下回ったらテストを落とす。
      thresholds: { 100: true },
    },
    projects: [
      {
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.ts", "*.test.ts"],
          exclude: ["src/**/*.browser.test.ts", "src/**/*.worker.test.ts"],
        },
      },
      {
        plugins: [
          tanstackVirtualStub,
          cloudflareTest({
            main: "./src/server.ts",
            miniflare: {
              // Vite+ の Vitest は inspector を読み込むため、テスト実行時だけ有効にする。
              compatibilityDate: "2025-09-02",
              compatibilityFlags: [
                "nodejs_compat",
                "enable_nodejs_inspector_module",
                "enable_nodejs_inspector_local_dev",
              ],
              serviceBindings: { API: "turf-notes-api" },
              workers: [apiWorker],
            },
            remoteBindings: false,
          }),
        ],
        test: {
          name: "worker",
          include: ["src/**/*.worker.test.ts"],
        },
      },
      {
        extends: ".storybook/vite.config.ts",
        plugins: [viteReact(), msw()],
        optimizeDeps: {
          // src/rpc/client.ts の SSR 分岐が動的 import する ssr-fetch.ts はブラウザでは実行されない。
          // 事前バンドル対象から外して `#tanstack-start-entry` の解決失敗を防ぐ。
          exclude: [
            "@tanstack/react-start",
            "@tanstack/react-start/server",
            "@tanstack/start-server-core",
          ],
          // テスト実行中のオンザフライ最適化によるリロードを防ぐ。
          include: [
            "@turf-notes/domain > @internationalized/date",
            "@orpc/client",
            "@orpc/client/fetch",
            "@orpc/contract",
            "@orpc/react-query",
            "@orpc/server",
            "@orpc/server/fetch",
            "valibot",
          ],
        },
        test: {
          name: "browser",
          include: ["src/**/*.browser.test.{ts,tsx}"],
          // reduced-motion テストは専用プロジェクトでエミュレーション付きで実行する。
          exclude: ["src/reduced-motion.browser.test.tsx"],
          setupFiles: ["src/test-browser-setup.ts"],
          // 既定の viewport は 414x896（モバイル）。このプロジェクトのテストは
          // デスクトップを既定として書かれている（モバイルは個別に page.viewport で切り替える）。
          browser: {
            ...chromiumBrowser("browser-chromium"),
            commands: {
              enableVirtualAuthenticator,
              removeVirtualAuthenticator,
            },
            viewport: { height: 720, width: 1280 },
          },
        },
      },
      {
        extends: ".storybook/vite.config.ts",
        plugins: [viteReact(), msw()],
        test: {
          name: "browser-reduced-motion",
          include: ["src/reduced-motion.browser.test.tsx"],
          setupFiles: ["src/test-browser-setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              launchOptions: {
                args: [
                  "--enable-features=DeferRendererTasksAfterInput:policy/minimal-types",
                ],
              },
              contextOptions: { reducedMotion: "reduce" },
            }),
            instances: [
              { browser: "chromium", name: "browser-reduced-motion-chromium" },
            ],
            viewport: { height: 720, width: 1280 },
          },
        },
      },
      {
        extends: ".storybook/vite.config.ts",
        plugins: [
          storybookTest({
            configDir: storybookConfigDir,
          }),
        ],
        test: {
          // addon は `storybook:<Storybook の configDir>` の名前でプロジェクトを引くので、
          // ここで別名を付けると Storybook のテストパネルがプロジェクトを見つけられない。
          name: `storybook:${storybookConfigDir}`,
          // サイドバーは md 未満で畳まれるので、ストーリーはデスクトップ幅で走らせる。
          browser: {
            ...chromiumBrowser("storybook-chromium"),
            viewport: { height: 720, width: 1280 },
          },
        },
      },
    ],
  },
});
