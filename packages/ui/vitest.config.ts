import path from "node:path";

import { pandacss } from "@pandacss/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

export default defineConfig({
  // transform は coverage 計測を壊すので、テストでは有効にしない。
  plugins: [pandacss(), viteReact()],
  resolve: {
    alias: {
      "styled-system": path.resolve(import.meta.dirname, "styled-system"),
    },
  },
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
            "@tiptap/extension-blockquote",
            "@tiptap/extension-bold",
            "@tiptap/extension-code",
            "@tiptap/extension-code-block",
            "@tiptap/extension-document",
            "@tiptap/extension-hard-break",
            "@tiptap/extension-heading",
            "@tiptap/extension-horizontal-rule",
            "@tiptap/extension-italic",
            "@tiptap/extension-link",
            "@tiptap/extension-list",
            "@tiptap/extension-paragraph",
            "@tiptap/extension-strike",
            "@tiptap/extension-table",
            "@tiptap/extension-text",
            "@tiptap/extensions",
            "@tiptap/markdown",
            "@tiptap/react",
            "@tiptap/react/menus",
            "lucide-react",
            "markdown-it",
            "react",
            "react-aria-components",
            "react-aria-components/Sheet",
            "react-dom",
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
            instances: [{ browser: "chromium", name: "ui-chromium" }],
          },
        },
      },
    ],
  },
});
