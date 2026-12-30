import path from "node:path";

import { pandacss } from "@pandacss/vite";
import { defineConfig } from "vite-plus";

/**
 * Storybook 専用の Vite 設定。アプリ本体の `vite.config.ts`（Cloudflare / TanStack Start）は
 * Storybook には要らないので読み込ませない。
 */
export default defineConfig({
  // transform は coverage 計測を壊すので、テスト / Storybook では有効にしない。
  plugins: [pandacss()],
  // React Aria の Virtualizer は NODE_ENV=test のとき process.env.VIRT_ON が無いと
  // 実測幅を使わず Infinity にする。ブラウザのテストでは実寸で並べたいので有効にする。
  define: { "process.env.VIRT_ON": "true" },
  // テスト実行中のオンザフライ最適化によるリロードを防ぐ。
  optimizeDeps: {
    include: [
      "@turf-notes/ui > @tiptap/react/menus",
      "@turf-notes/ui > react-aria/useContextMenu",
    ],
  },
  resolve: {
    alias: {
      "cloudflare:workers": path.resolve(
        import.meta.dirname,
        "./cloudflare-workers-stub.ts"
      ),
      "styled-system": path.resolve(import.meta.dirname, "../styled-system"),
    },
  },
});
