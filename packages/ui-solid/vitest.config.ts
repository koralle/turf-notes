import { playwright } from "@vitest/browser-playwright";
import { mergeConfig } from "vite";
import { defineConfig } from "vitest/config";

import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      coverage: {
        provider: "v8",
        // 移植仕様として見るのは部品のコードだけ。styles（css 定義）・stories・
        // re-export の index・テストは数えない。
        include: ["src/components/**/*.tsx"],
        exclude: ["**/*.test.tsx", "**/*.stories.tsx"],
        reporter: ["text", "json-summary", "json"],
        reportOnFailure: true,
        // 100% を「報告」で終わらせず、下回ったらテストを落とす。
        thresholds: { 100: true },
      },
      projects: [
        {
          test: {
            name: "unit",
            environment: "node",
            include: ["src/**/*.test.ts"],
            exclude: ["src/**/*.browser.test.ts"],
          },
        },
        {
          // テスト実行中のオンザフライ最適化によるリロードを防ぐ（初回の CI で
          // "Vite unexpectedly reloaded a test" になり、ファイルが import できない）。
          optimizeDeps: {
            include: [
              "@internationalized/date",
              "@solidjs/web",
              "markdown-it",
              "solid-js",
            ],
          },
          test: {
            name: "browser",
            include: ["src/**/*.browser.test.{ts,tsx}"],
            setupFiles: ["src/test-setup.ts"],
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({
                launchOptions: {
                  args: [
                    "--enable-features=DeferRendererTasksAfterInput:policy/minimal-types",
                  ],
                },
              }),
              instances: [{ browser: "chromium", name: "ui-solid-chromium" }],
            },
          },
        },
      ],
    },
  })
);
