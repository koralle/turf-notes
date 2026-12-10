import { defineConfig } from "@pandacss/dev";
import { uiPresets } from "@turf-notes/ui-react/panda-preset";

/**
 * デザイントークンは `@turf-notes/ui-react` の preset が正本。
 * ここはアプリの走査範囲と出力先だけを持つ。
 */
export default defineConfig({
  // v2 は preset を自動で追加しない。並び順はパッケージ側の `uiPresets` が正本。
  presets: uiPresets,
  // リセットは `src/index.css` で読み込む kiso.css。ここを true に戻すと
  // reset レイヤーで二重になり、kiso.css とどちらが勝つか分からなくなる。
  preflight: false,
  // UI パッケージのソースも同じ CSS に載せる（パッケージは CSS を出さない）。
  include: ["./src/**/*.{ts,tsx}", "../../packages/ui-react/src/**/*.{ts,tsx}"],
  exclude: [],
  outdir: "styled-system",
  jsxFramework: "react",
});
