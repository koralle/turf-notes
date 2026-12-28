import { pandaUiOxlint, pandaWebOxlint } from "@turf-notes/panda-lint";
import { defineConfig } from "vite-plus";

import { webLint } from "./apps/web/lint.ts";
import { oxfmtConfig } from "./packages/forge/src/oxfmt.ts";
import { createOxlintConfig } from "./packages/forge/src/oxlint.ts";
import { uiLint } from "./packages/ui/lint.ts";

// Vite+ のルート設定。lint / fmt の共通設定は @turf-notes/forge が持ち、
// ここはそれを組み立ててパッケージ固有の override を載せるだけにする。
// 以前は oxlint.config.ts / oxfmt.config.ts のネスト設定で表現していたが、
// Vite+（vp lint / vp check）はルートのこの設定だけを見る。
const baseLint = createOxlintConfig();

// TanStack Router が生成する route tree は整形・lint の対象外にする
// （vp migrate が入れた既定の無視に相当する）。
const routeTree = "apps/web/src/routeTree.gen.ts";

export default defineConfig({
  fmt: {
    ...oxfmtConfig,
    ignorePatterns: [
      ...(oxfmtConfig.ignorePatterns ?? []),
      // skills CLI が生成するロックファイル（手で整形しない）
      "skills-lock.json",
      routeTree,
    ],
  },
  lint: {
    ...baseLint,
    ignorePatterns: [...(baseLint.ignorePatterns ?? []), routeTree],
    jsPlugins: [
      ...(baseLint.jsPlugins ?? []),
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
    ],
    rules: {
      ...baseLint.rules,
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    settings: webLint.settings,
    // 型検査も vp check に一本化する（tsrs-lint）。各パッケージの `typecheck` は
    // `vp check --no-fmt --no-lint` で型検査だけを回す。
    options: { typeAware: true, typeCheck: true },
    overrides: [
      ...(baseLint.overrides ?? []),
      {
        files: ["apps/web/**"],
        plugins: webLint.plugins,
        jsPlugins: [...webLint.jsPlugins, pandaWebOxlint.jsPlugin],
        rules: { ...webLint.rules, ...pandaWebOxlint.rules },
      },
      ...webLint.overrides,
      {
        files: ["packages/ui/**"],
        plugins: uiLint.plugins,
        jsPlugins: [pandaUiOxlint.jsPlugin],
        rules: { ...uiLint.rules, ...pandaUiOxlint.rules },
      },
    ],
  },
});
