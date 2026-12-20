import react from "ultracite/oxlint/react";

// packages/ui 固有の lint 設定。ルートの vite.config.ts が読み込み、
// `packages/ui/**` の override として適用する（Vite+ はルートの設定だけを見るため）。
// React を使うパッケージなので react / jsx-a11y を forge の共通設定に足す。
export const uiLint = {
  plugins: react.plugins,
  rules: {
    ...react.rules,
    // React Aria の <Label> は htmlFor を field の context から受け取るため、
    // 静的に辿れる関連付けが無い。ラベルの結線は React Aria 側が持つ。
    "jsx-a11y/label-has-associated-control": "off" as const,
  },
};
