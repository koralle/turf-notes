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
  // warning でも CI を落とす。
  blocking: "warning",
  // インラインの disable コメントで指摘を消させない。
  respectInlineDisables: false,
  // 既定で有効なルールに加え、個別に指定したルールを有効にする（Oxlint 側と被るものは off）。
  customRulesOnly: false,
  rules: {
    // 既定で off のルールのうち、有効にする 2 つ。
    "react-doctor/forwarded-set-state-in-effect": "error",
    "react-doctor/no-controlled-selection-focus-effect": "error",
    // TanStack Query の 9 ルールは Oxlint（jsPlugin）側が正。ここでは二重に指摘しない。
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
  // design タグと test / story ファイルも既定では CI ゲートから外れるので、対象に含める。
  surfaces: {
    ciFailure: {
      includeTags: ["design"],
      includeFileContexts: ["test", "story"],
    },
  },
});
