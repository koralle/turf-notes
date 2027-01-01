import fs from "node:fs/promises";
import path from "node:path";

import { cloudflare } from "@cloudflare/vite-plugin";
import { pandacss } from "@pandacss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import {
  apiDevVars,
  assertConnectionUrl,
  setApiDevVar,
} from "@turf-notes/db/dev-vars";
import viteReact from "@vitejs/plugin-react";
import { bindings } from "cf/config";
import { defineConfig, lazyPlugins } from "vite-plus";
import type { Plugin } from "vite-plus";
import { bundleAnalyzerPlugin } from "vite/rolldown/experimental";

import apiConfig from "../api/cloudflare.config.ts";

const apiRoot = path.resolve(import.meta.dirname, "../api");
const devServerPort = 3000;
const devServerUrl = `http://localhost:${devServerPort}`;

/**
 * `.dev.vars` の検査と書き換えは dev サーバーの起動時だけ行う。
 * 設定の評価時に走らせると、`knip` のように設定を読み込むだけのツールまで
 * `.dev.vars` を要求してしまう（CI には存在しない）。
 */
const devDbUrlPlugin = (): Plugin => ({
  apply: "serve",
  name: "turf-notes:dev-db-url",
  configureServer: () => {
    const vars = apiDevVars();

    assertConnectionUrl(vars["TURSO_CONNECTION_URL"]);
    setApiDevVar(
      "BETTER_AUTH_URL",
      process.env["PORTLESS_URL"] ?? devServerUrl
    );
  },
});

/**
 * dev では API を auxiliary worker として同梱する。設定は API 側の
 * `cloudflare.config.ts` から借り、`.dev.vars` の値だけを vars として渡す
 * （secret の実体は本番のアカウントにあり、ローカルでは読めない）。
 */
const apiAuxiliaryWorker = (vars: Record<string, string>) => ({
  config: {
    ...apiConfig.worker,
    entrypoint: path.join(apiRoot, "src/index.ts"),
    env: {
      ...Object.fromEntries(
        Object.entries(vars).map(([key, value]) => [key, bindings.text(value)])
      ),
      // `.dev.vars` の値は dev サーバーの起動時に書き換わるので、これから使う URL を渡す。
      BETTER_AUTH_URL: bindings.text(
        process.env["PORTLESS_URL"] ?? devServerUrl
      ),
    },
  },
});

/**
 * 分析ビルドはブラウザに届くコードだけを対象にする。SSR（Workers）側の出力は
 * ユーザーがダウンロードしないので、client 環境にだけプラグインを渡す。
 * 普段のビルドに影響させないため、環境変数で明示的にオンにしたときだけ返す。
 */
const analyzeBundle = process.env["ANALYZE_BUNDLE"] === "1";

const bundleAnalyzers = () =>
  analyzeBundle
    ? {
        client: {
          build: {
            rolldownOptions: {
              plugins: [
                bundleAnalyzerPlugin({ fileName: "bundle-report/client.json" }),
                bundleAnalyzerPlugin({
                  fileName: "bundle-report/client.md",
                  format: "md",
                }),
              ],
            },
          },
        },
      }
    : {};

/**
 * `bundleAnalyzerPlugin` は outDir の中にしか書けない（`..` を含む fileName を拒否
 * する）。レポートがデプロイ対象の outDir に残らないよう、ビルド後に移す。
 */
const moveBundleReports = (): Plugin => ({
  apply: "build",
  async closeBundle() {
    if (this.environment.name !== "client") {
      return;
    }

    const { outDir } = this.environment.config.build;
    const target = path.resolve(import.meta.dirname, ".bundle-report");

    await fs.rm(target, { force: true, recursive: true });
    await fs.rename(path.join(outDir, "bundle-report"), target);
  },
  name: "turf-notes:move-bundle-reports",
});

/** 出力先や生成物を入力に数えると、置いてあるだけでキャッシュが落ちるので除く。 */
const buildInputs = [
  { auto: true },
  "!.bundle-report",
  "!.bundle-report/**",
  "!.cloudflare",
  "!.cloudflare/**",
  // vite.config.ts が ../api/cloudflare.config.ts を読むので、api の出力も数えない。
  "!../api/.cloudflare",
  "!../api/.cloudflare/**",
  "!.tanstack",
  "!.tanstack/**",
  "!.vitest",
  "!.vitest/**",
  "!dist",
  "!dist/**",
  "!storybook-static",
  "!storybook-static/**",
  "!styled-system",
  "!styled-system/**",
];

export default defineConfig(({ command }) => {
  // build / preview では API を同梱しない（apps/api から別にデプロイする）。
  const cloudflarePlugin =
    command === "serve"
      ? cloudflare({
          auxiliaryWorkers: [apiAuxiliaryWorker(apiDevVars())],
          // 既定は 9229 固定なので、複数の worktree を同時に起動すると衝突する。
          // 0 にすると空いているポートを選ぶ（warning も出ない）。
          inspectorPort: 0,
          viteEnvironment: { name: "ssr" },
        })
      : cloudflare({ inspectorPort: 0, viteEnvironment: { name: "ssr" } });

  return {
    environments: bundleAnalyzers(),
    plugins: lazyPlugins(() => [
      pandacss({ transform: true }),
      devDbUrlPlugin(),
      cloudflarePlugin,
      tanstackStart({
        // ルート直下のテストとストーリーはルートとして読ませない。
        router: {
          routeFileIgnorePattern: String.raw`\.(stories|test)\.(ts|tsx)$`,
        },
      }),
      viteReact(),
      ...(analyzeBundle ? [moveBundleReports()] : []),
    ]),
    resolve: {
      alias: {
        "styled-system": path.resolve(import.meta.dirname, "styled-system"),
      },
    },
    run: {
      tasks: {
        // 生成物は 127 ファイルになるので、タスク既定のキャッシュに載せて復元で済ませる。
        "panda-codegen": {
          cache: {
            // .cloudflare / .tanstack / .vitest / dist / storybook-static / styled-system は
            // ビルドや実行の出力で、codegen の入力ではない。置いてあるだけでキャッシュが落ちるのを防ぐ。
            input: [
              { auto: true },
              "!.bundle-report",
              "!.bundle-report/**",
              "!.cloudflare",
              "!.cloudflare/**",
              "!.tanstack",
              "!.tanstack/**",
              "!.vitest",
              "!.vitest/**",
              "!dist",
              "!dist/**",
              "!storybook-static",
              "!storybook-static/**",
              "!styled-system",
              "!styled-system/**",
            ],
          },
          command: "panda codegen --max-warnings=0",
        },
        // 入出力を分けないと、出力が置いてあるだけでキャッシュが落ちる。
        build: {
          cache: {
            input: buildInputs,
            output: [".cloudflare/**"],
          },
          command: "cf build",
          dependsOn: ["panda-codegen"],
        },
        "build-storybook": {
          cache: {
            input: buildInputs,
            output: ["storybook-static/**"],
          },
          command: "storybook build",
          dependsOn: ["panda-codegen"],
        },
        test: {
          cache: false,
          command: "vp test run",
          dependsOn: ["panda-codegen"],
        },
        "test:coverage": {
          cache: false,
          // カバレッジは unit・worker・Vitest Browser Mode の実行だけで測る。
          // Storybook は見た目と操作の確認として別に回し、100% の対象に数えない。
          command: [
            "vp test run --coverage --project=unit --project=worker --project=browser",
            "vp test run --project=storybook:*",
          ],
          dependsOn: ["panda-codegen"],
        },
      },
    },
    server: {
      // Portless 経由のときは portless が `--port` を渡すので、そちらが優先される。
      // `PORTLESS=0 pnpm dev` では 3000 で待ち受ける。
      port: devServerPort,
      strictPort: true,
      watch: {
        // build-storybook の出力まで監視すると、ページのリロードが走る。
        ignored: ["**/storybook-static/**"],
      },
    },
  };
});
