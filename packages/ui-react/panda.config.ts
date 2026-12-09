import { defineConfig } from "@pandacss/dev";

import uiPreset from "./panda-preset";

/**
 * UI パッケージ単体で型を出すための設定。アプリの CSS はアプリ側の設定が
 * 同じ preset と一緒に生成するので、ここは `styled-system` の型とヘルパーだけを作る。
 */
export default defineConfig({
  // v2 は preset を自動で追加しない。v1 の既定（base + panda）を明示する。
  presets: ["@pandacss/preset-base", "@pandacss/preset-panda", uiPreset],
  // リセットはアプリ側が kiso.css で読み込む。
  preflight: false,
  include: ["./src/**/*.{ts,tsx}"],
  exclude: [],
  outdir: "styled-system",
  jsxFramework: "react",
});
