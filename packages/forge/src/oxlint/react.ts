import type { OxlintOverride } from "oxlint";
import react from "ultracite/oxlint/react";

import type { PackageOverride } from "./profile.ts";

// デザイン済みの部品があるのに素の要素を書く事故を止める。
// テストと stories は素の要素で振る舞いを確かめる fixture が正当なので除く。
// ルールはプラグインを登録した同じ override に置く（別の override では効かない）。
// 見るのは小文字の素の要素だけ。react-aria-components の <Input> / <Dialog> のような
// 大文字始まりの部品は対象外（検索の combobox のように TextField で置き換えられないものがある）。
export const reactOverrides = [
  {
    excludeFiles: ["**/*.test.tsx", "**/*.stories.tsx"],
    files: ["**/*.tsx"],
    plugins: react.plugins,
    rules: {
      "react/forbid-elements": [
        "error",
        {
          forbid: [
            {
              element: "button",
              message: "ボタンには @turf-notes/ui の Button を使う。",
            },
            {
              element: "dialog",
              message:
                "ダイアログには @turf-notes/ui の ConfirmDialog か TagEditDialog を使う。",
            },
            {
              element: "input",
              message: "入力欄には @turf-notes/ui の TextField を使う。",
            },
          ],
        },
      ],
    },
  },
] satisfies PackageOverride[];

export const reactConfig = {
  plugins: react.plugins,
  rules: react.rules,
} satisfies Pick<OxlintOverride, "plugins" | "rules">;
