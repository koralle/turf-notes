import path from "node:path";

import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

/** Storybook はこのパッケージの Vite 設定を読むので、Solid の変換はここに置く。 */
export default defineConfig({
  plugins: [solid()],
  resolve: {
    alias: {
      // vitest-browser-solid 1.0 は Solid 1 の DOM レンダラ（`solid-js/web`）を読む。
      // Solid 2 では `@solidjs/web` に移っているので、テストの render だけ差し替える。
      "solid-js/web": "@solidjs/web",
      "styled-system": path.resolve(import.meta.dirname, "styled-system"),
    },
  },
});
