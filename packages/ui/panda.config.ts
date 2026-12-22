import { defineConfig } from "@pandacss/dev";
import { uiPresets } from "@turf-notes/panda-preset";

/**
 * UI パッケージ単体で型を出すための設定。アプリの CSS はアプリ側の設定が
 * 同じ preset と一緒に生成するので、ここは `styled-system` の型とヘルパーだけを作る。
 */
export default defineConfig({
  // v2 は preset を自動で追加しない。並び順は `@turf-notes/panda-preset` の `uiPresets` が正本。
  presets: uiPresets,
  // リセットはアプリ側が kiso.css で読み込む。
  preflight: false,
  include: ["./src/**/*.{ts,tsx}"],
  exclude: [],
  outdir: "styled-system",
  jsxFramework: "react",
});
