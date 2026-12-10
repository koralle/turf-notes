import { defineConfig } from "@pandacss/dev";
import { uiPresets } from "@turf-notes/ui-react/panda-preset";

/**
 * UI パッケージ単体で型を出すための設定。トークンの正本は
 * `@turf-notes/ui-react/panda-preset` なので、ここは走査範囲と出力先だけを持つ。
 *
 * `jsxFramework` は指定しない。Panda の Solid 向け codegen は Solid 1 の出力しか
 * 持たず（Solid 2 対応は未リリース）、このパッケージは `css()` しか使わないため。
 */
export default defineConfig({
  // v2 は preset を自動で追加しない。並び順は `uiPresets` が正本。
  presets: uiPresets,
  // リセットはアプリ側が kiso.css で読み込む。
  preflight: false,
  include: ["./src/**/*.{ts,tsx}"],
  exclude: [],
  outdir: "styled-system",
});
