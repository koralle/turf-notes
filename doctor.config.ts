import { defineConfig } from "react-doctor/api";

// React を使うのは apps/web と packages/ui。ルートから 2 つを別々に採点する。
export default defineConfig({
  projects: ["apps/web", "packages/ui"],
  // ビルド成果物は診断しない（cf の出力は `.cloudflare/output`）。
  ignore: {
    files: ["**/dist/**", "**/.cloudflare/**", "**/storybook-static/**"],
  },
  // スコア API へ診断（ファイルパスと指摘文）を送らない。CI でも同じ設定で走らせる。
  noScore: true,
  // いまは指摘を直さず advisory で回す。落ち着いたら warning / error に締める。
  blocking: "none",
  // oxlint 由来（ported）のルールは Oxlint 側の設定が正。既定で外し、
  // Oxlint で拾えないものだけ rules で戻す。
  // rules list は customRulesOnly を反映しない（port 元ルールは既定値のまま出る）。
  customRulesOnly: true,
  rules: {
    // Oxlint では off / nursery のままにしているルール。
    "react-doctor/no-autofocus": "warn",
    "react-doctor/no-unknown-property": "warn",
    "react-doctor/only-export-components": "warn",
    "react-doctor/forward-ref-uses-ref": "warn",
    "react-doctor/require-render-return": "error",
    "react-doctor/jsx-no-jsx-as-prop": "warn",
    "react-doctor/jsx-no-new-array-as-prop": "warn",
    "react-doctor/jsx-no-new-function-as-prop": "warn",
    "react-doctor/jsx-no-new-object-as-prop": "warn",
    // Oxlint に同じルールが無い状態・購読系。
    "react-doctor/no-adjust-state-on-prop-change": "warn",
    "react-doctor/no-chain-state-updates": "warn",
    "react-doctor/no-derived-state": "warn",
    "react-doctor/no-event-handler": "warn",
    "react-doctor/no-initialize-state": "warn",
    "react-doctor/no-pass-data-to-parent": "warn",
    "react-doctor/no-pass-live-state-to-parent": "warn",
    "react-doctor/no-reset-all-state-on-prop-change": "warn",
    // useEffect の非理想的な使い方を絞る既定 off のルール。
    "react-doctor/activity-wraps-effect-heavy-subtree": "error",
    "react-doctor/forwarded-set-state-in-effect": "error",
    "react-doctor/no-controlled-selection-focus-effect": "error",
    // TanStack Query の 9 ルールは Oxlint（jsPlugin）側が正。doctor は advisory で
    // 回していて落とせないので、二重に指摘しないようここでは切る。
    "react-doctor/query-destructure-result": "off",
    "react-doctor/query-floating-mutate-async": "off",
    "react-doctor/query-mutation-missing-invalidation": "off",
    "react-doctor/query-no-mutation-in-effect-as-read": "off",
    "react-doctor/query-no-query-in-effect": "off",
    "react-doctor/query-no-rest-destructuring": "off",
    "react-doctor/query-no-usequery-for-mutation": "off",
    "react-doctor/query-no-void-query-fn": "off",
    "react-doctor/query-stable-query-client": "off",
    // TanStack Start は Oxlint の jsPlugin で発火する 11 ルールだけ切る。
    // 残りの 3 つは Oxlint 側では動かないのでここで error にする。
    "react-doctor/tanstack-start-loader-parallel-fetch": "off",
    "react-doctor/tanstack-start-no-anchor-element": "off",
    "react-doctor/tanstack-start-no-dynamic-server-fn-import": "off",
    "react-doctor/tanstack-start-no-navigate-in-render": "off",
    "react-doctor/tanstack-start-no-secrets-in-loader": "off",
    "react-doctor/tanstack-start-no-use-server-in-handler": "off",
    "react-doctor/tanstack-start-no-useeffect-fetch": "off",
    "react-doctor/tanstack-start-redirect-in-try-catch": "off",
    "react-doctor/tanstack-start-route-property-order": "off",
    "react-doctor/tanstack-start-server-fn-method-order": "off",
    "react-doctor/tanstack-start-server-fn-validate-input": "off",
    "react-doctor/tanstack-start-get-mutation": "error",
    "react-doctor/tanstack-start-missing-head-content": "error",
    "react-doctor/tanstack-start-missing-scripts": "error",
    // 上流で廃止済み（recommendation が "Retired:"）。動かす先が無いので切る。
    "react-doctor/tanstack-start-no-direct-fetch-in-loader": "off",
  },
});
