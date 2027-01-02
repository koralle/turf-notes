import pluginQuery from "@tanstack/eslint-plugin-query";
import { defineConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import landmines from "ultracite/oxlint/landmines";
import tanstack from "ultracite/oxlint/tanstack";

import { pandaUiConfig, pandaWebConfig } from "./panda.ts";
import { reactConfig, reactOverrides } from "./react.ts";
import { storybookOverrides } from "./storybook.ts";
import { vitestConfig } from "./vitest.ts";

const testFiles = ["**/*.test.{ts,tsx}"];
const scriptFiles = ["**/scripts/**/*.ts"];
const storyFiles = ["**/*.stories.{ts,tsx}"];

const sharedConfig = defineConfig({
  extends: [core, vitestConfig, landmines, antiSlop],
  jsPlugins: [{ name: "turf-notes", specifier: "@turf-notes/oxlint-plugin" }],
  rules: {
    // 契約スキーマのバレルは意図して持つ（domain の再エクスポートを含むため既定の 100 では足りない）。
    // サブパス export で回避すると公開面が概念ごとに非対称になるので、閾値側で受ける。
    "oxc/no-barrel-file": ["error", { threshold: 150 }],
    // コールバックを Promise へ書き換える前提のルール。TanStack Query の
    // コールバック API と Better Auth のフックは callback 前提で、書き換えると
    // 呼び出し側の設計が変わるため無効。
    "promise/prefer-await-to-callbacks": "off",
    // コメントは「なぜ」を残す規約。差分を語るコメントの検出は要らない。
    "landmines/no-comments": "off",
    // 戻り値型は procedure / hook / port の契約として明示する。
    "landmines/no-explicit-return-types": "off",
  },
  overrides: [
    {
      files: testFiles,
      rules: {
        "turf-notes/no-for-in-test": "error",
      },
    },
    {
      files: [...testFiles, ...scriptFiles],
      rules: {
        // 任意の値をスキーマへ通して合否を見るヘルパーは、`unknown` で受けて
        // `v.safeParse` するのが正しい形（ここが入力の境界）。
        "anti-slop/no-unknown-parameters": "off",
        // 差し替える port の戻り値はテスト側で決めるので、`Promise<unknown>` を受ける。
        "anti-slop/no-unknown-returns": "off",
        // 契約のエラー型へ絞る `as` は、テストで応答を読み解くための最短経路。
        // `SAFETY:` を全件に書くのは、テストでは読む人への情報量が増えないので要らない。
        "anti-slop/require-safety-comment-for-type-assertion": "off",
        "typescript/no-unsafe-type-assertion": "off",
        // `expect(await …)` を `await expect(…).resolves` に直すのが基本線だが、
        // 応答の 1 項目だけを見る `expect((await …).version)` はそのままにする。
        "unicorn/no-await-expression-member": "off",
      },
    },
    {
      // stories はテスト fixture と同じ扱い。prod のコードでは unsafe 系を有効に保つ。
      files: storyFiles,
      rules: {
        // ハンドラの差し替えは「何もしない」が正当な応答になる。
        "no-empty-function": "off",
        // 差し替える port が Promise を返す以上 async になるが、本文に await は無い。
        "require-await": "off",
        "typescript/no-unsafe-argument": "off",
        "typescript/no-unsafe-assignment": "off",
        "typescript/no-unsafe-call": "off",
        "typescript/no-unsafe-member-access": "off",
        "typescript/no-unsafe-return": "off",
        "typescript/no-unsafe-type-assertion": "off",
      },
    },
  ],
});

export const lintConfig = defineConfig({
  // 全カテゴリ（nursery・restriction を含む）を deny にする。プリセットで明示的に off な
  // ルールと、各 override で理由を書いて外したものだけを個別ルール指定で除外する。
  categories: {
    correctness: "deny",
    suspicious: "deny",
    pedantic: "deny",
    perf: "deny",
    style: "deny",
    restriction: "deny",
    nursery: "deny",
  },
  extends: [sharedConfig],
  // Oxlint は extends した設定の ignorePatterns を継承しない。
  ignorePatterns: [
    ...core.ignorePatterns,
    "**/.agents/skills/**",
    "**/styled-system/**",
  ],
  jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
  options: {
    typeAware: true,
    typeCheck: true,
    // warn のまま残っているルールやプラグインの warning も `pnpm check` を落とす。
    denyWarnings: true,
    // 効いていない oxlint-disable は error にする。eslint-disable は信用しない。
    reportUnusedDisableDirectives: "deny",
    respectEslintDisableDirectives: false,
  },
  rules: {
    "vite-plus/prefer-vite-plus-imports": "error",
  },
  overrides: [
    {
      // TS の名前解決は typeCheck が担う。no-undef は型宣言を誤検出するため TS では切る
      // （JS ファイルでは nursery カテゴリとして有効のまま）。
      files: ["**/*.{ts,tsx,mts,cts}"],
      rules: { "no-undef": "off" },
    },
    {
      files: ["apps/web/**"],
      plugins: reactConfig.plugins,
      jsPlugins: [
        ...pandaWebConfig.jsPlugins,
        { name: "@tanstack/query", specifier: "@tanstack/eslint-plugin-query" },
        { name: "react-doctor", specifier: "oxlint-plugin-react-doctor" },
      ],
      rules: {
        ...reactConfig.rules,
        ...pandaWebConfig.rules,
        ...pluginQuery.configs.recommended.rules,
        // warning は `pnpm check` を落とさないので error に揃える。
        "@tanstack/query/no-rest-destructuring": "error",
        "@tanstack/query/no-unfiltered-cache-subscribe": "error",
        // recommended 外だが、query の定義を hook と同居させない規約として使う。
        "@tanstack/query/prefer-query-options": "error",
        // 順序を揃えるだけでバグは捕まえない。fix が他のルールの fix と重なると
        // 余分な空白が残るため使わない。
        "@tanstack/query/infinite-query-property-order": "off",
        "@tanstack/query/mutation-property-order": "off",
        // 型情報（parserServices）を要るので oxlint では何も見ない。oxlint の jsPlugin に
        // 型が渡るようになったら戻す。
        "@tanstack/query/no-void-query-fn": "off",
        // React Doctor の TanStack Query ルール。二重に指摘しないよう
        // doctor.config.ts 側を off にしてここで error として止める。rest destructuring と
        // stable QueryClient は @tanstack/query 側と同じなのでそちらに任せる。
        "react-doctor/query-destructure-result": "error",
        "react-doctor/query-floating-mutate-async": "error",
        "react-doctor/query-mutation-missing-invalidation": "error",
        "react-doctor/query-no-mutation-in-effect-as-read": "error",
        "react-doctor/query-no-query-in-effect": "error",
        "react-doctor/query-no-usequery-for-mutation": "error",
        "react-doctor/query-no-void-query-fn": "error",
        // React Doctor の TanStack Start ルールのうち、oxlint の jsPlugin で発火する
        // 11 個。残り（get-mutation / missing-head-content / missing-scripts）は
        // doctor 側で error にする。
        "react-doctor/tanstack-start-loader-parallel-fetch": "error",
        "react-doctor/tanstack-start-no-anchor-element": "error",
        "react-doctor/tanstack-start-no-dynamic-server-fn-import": "error",
        "react-doctor/tanstack-start-no-navigate-in-render": "error",
        "react-doctor/tanstack-start-no-secrets-in-loader": "error",
        "react-doctor/tanstack-start-no-use-server-in-handler": "error",
        "react-doctor/tanstack-start-no-useeffect-fetch": "error",
        "react-doctor/tanstack-start-redirect-in-try-catch": "error",
        "react-doctor/tanstack-start-route-property-order": "error",
        "react-doctor/tanstack-start-server-fn-method-order": "error",
        "react-doctor/tanstack-start-server-fn-validate-input": "error",
      },
    },
    {
      files: ["packages/ui/**"],
      plugins: reactConfig.plugins,
      jsPlugins: pandaUiConfig.jsPlugins,
      rules: {
        ...reactConfig.rules,
        ...pandaUiConfig.rules,
        // React Aria の <Label> は htmlFor を field の context から受け取るため、
        // 静的に辿れる関連付けが無い。ラベルの結線は React Aria 側が持つ。
        "jsx-a11y/label-has-associated-control": "off",
      },
    },
    ...reactOverrides,
    ...tanstack.overrides,
    {
      // readonly は型にしか現れず実行時の値は入力と同一なので、valibot の検証では示せない。
      files: ["packages/domain/src/readonly.ts"],
      rules: { "typescript/no-unsafe-type-assertion": "off" },
    },
    {
      // ルートのコンポーネントはフレームワークが関数宣言で置く（`function XxxPage()`）。
      // ルート定義がコンポーネントを下で宣言するのは file-based routing の定型なので、
      // 巻き上げに頼る参照を許す。
      // TanStack Router は `throw redirect()` / `throw notFound()` を制御フローに使う。
      // 投げる値は Error ではなく Response 相当なので、ルート層だけ例外にする。
      files: ["apps/web/src/routes/**/*.ts", "apps/web/src/routes/**/*.tsx"],
      rules: {
        "func-style": "off",
        "no-use-before-define": "off",
        "react/function-component-definition": "off",
        "typescript/only-throw-error": "off",
      },
    },
    {
      // クライアントの生成途中に、自分自身（router）と queryClient の両方を要る
      // 退出処理を置く必要があり、関数宣言の巻き上げに依存している。
      files: ["apps/web/src/router.tsx"],
      rules: {
        "func-style": "off",
        "no-use-before-define": "off",
      },
    },
    {
      // better-auth のパスキーは WebAuthn（ブラウザ API）を要り、実物をテストで動かせないので
      // authClient を差し替えている。MSW で HTTP を置き換える形へ寄せるのは別作業。
      files: ["apps/web/src/routes/sign-in/-lib/passkey-sign-in/index.test.ts"],
      rules: {
        "anti-slop/no-module-mocking": "off",
        "landmines/no-test-doubles": "off",
      },
    },
    {
      // サインインの失敗は fetch / WebAuthn の throw として `unknown` で飛んでくる。
      // この 3 ファイルがその境界で、`instanceof` で絞って文言に落とす相手（スキーマ）は無い。
      files: ["apps/web/src/routes/sign-in/-lib/**/*.ts"],
      rules: { "anti-slop/no-unknown-parameters": "off" },
    },
    {
      // oRPC のエラーは throw を経由すると型を失うため、未知の値からコードだけを取り出す。
      files: ["apps/web/src/rpc/client/index.ts"],
      rules: {
        "anti-slop/no-runtime-typeof": "off",
        "anti-slop/no-unknown-parameters": "off",
      },
    },
    {
      // Storybook の設定は knip が読み込んで評価する。`import.meta` の分割代入は
      // その評価で解決できず、設定が読めなくなって未使用ファイルの検出が止まる。
      files: ["apps/web/.storybook/main.ts"],
      rules: { "prefer-destructuring": "off" },
    },
    {
      // __root の shell を外して器に描くためのテスト用 seam。routeTree は共有の
      // 生成物なので、テスト終了時に元へ戻すことを前提に差し替える。
      files: ["apps/web/src/mocks/route.test-utils.tsx"],
      rules: { "landmines/no-imported-mutation": "off" },
    },
    ...storybookOverrides,
    {
      // MarkdownEditor はブラウザ統合テストが中心で、テストデータも含めて同じ test/ にまとめる。
      files: ["packages/ui/src/components/markdown-editor/test/**"],
      rules: {
        "landmines/test-dir-only-cross-functional": [
          "error",
          {
            allow: {
              "packages/ui/src/components/markdown-editor/test": 8,
            },
          },
        ],
      },
    },
    {
      // プロパティベーステストは生成値によって分岐するため、分岐ごとの expect が前提。
      // 通常の test の条件付き expect は vitest/no-conditional-expect が見る。
      files: ["packages/ui/src/**/*.property.test.ts"],
      rules: { "landmines/no-conditional-expect": "off" },
    },
  ],
});
