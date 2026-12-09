import { createOxlintConfig } from "@turf-notes/forge/oxlint";
import react from "ultracite/oxlint/react";

// このファイルを置いた時点で packages/ui-react 配下はルート oxlint.config.ts の対象外になる
// （Oxlint はファイルごとに最も近い設定だけを使い、親設定とはマージしない）。
// React を使うパッケージなので react / jsx-a11y を forge の共通設定に足す。
export default createOxlintConfig({
  extends: [react],
  overrides: [
    {
      // React Aria の <Label> は htmlFor を field の context から受け取るため、
      // 静的に辿れる関連付けが無い。ラベルの結線は React Aria 側が持つ。
      files: ["src/**/*.tsx"],
      rules: { "jsx-a11y/label-has-associated-control": "off" },
    },
  ],
});
