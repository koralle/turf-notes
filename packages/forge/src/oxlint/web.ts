import { pandaWebConfig } from "./panda.ts";
import { definePackageLint } from "./profile.ts";
import { reactDoctorConfig } from "./react-doctor.ts";
import { reactConfig } from "./react.ts";
import { storybookOverrides } from "./storybook.ts";

export const webLint = definePackageLint("apps/web", {
  plugins: reactConfig.plugins,
  jsPlugins: [...reactDoctorConfig.jsPlugins, ...pandaWebConfig.jsPlugins],
  rules: {
    ...reactConfig.rules,
    ...reactDoctorConfig.rules,
    ...pandaWebConfig.rules,
  },
  settings: reactDoctorConfig.settings,
  overrides: [
    // TanStack Router のルートファイルは URL をファイル名に持つ（`$.tsx` など）ため kebab-case を許す。
    {
      files: ["**/routes/**/*.{js,jsx,svelte,ts,tsx}"],
      rules: { "unicorn/filename-case": "off" },
    },
    {
      // ルートのコンポーネントはフレームワークが関数宣言で置く（`function XxxPage()`）。
      // ルート定義がコンポーネントを下で宣言するのは file-based routing の定型なので、
      // 巻き上げに頼る参照を許す。
      // TanStack Router は `throw redirect()` / `throw notFound()` を制御フローに使う。
      // 投げる値は Error ではなく Response 相当なので、ルート層だけ例外にする。
      files: ["src/routes/**/*.ts", "src/routes/**/*.tsx"],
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
      files: ["src/router.tsx"],
      rules: {
        "func-style": "off",
        "no-use-before-define": "off",
      },
    },
    {
      // better-auth のパスキーは WebAuthn（ブラウザ API）を要り、実物をテストで動かせないので
      // authClient を差し替えている。MSW で HTTP を置き換える形へ寄せるのは別作業。
      files: ["src/routes/sign-in/-lib/passkey-sign-in/index.test.ts"],
      rules: {
        "anti-slop/no-module-mocking": "off",
        "landmines/no-test-doubles": "off",
      },
    },
    {
      // サインインの失敗は fetch / WebAuthn の throw として `unknown` で飛んでくる。
      // この 3 ファイルがその境界で、`instanceof` で絞って文言に落とす相手（スキーマ）は無い。
      files: ["src/routes/sign-in/-lib/**/*.ts"],
      rules: { "anti-slop/no-unknown-parameters": "off" },
    },
    {
      // oRPC のエラーは throw を経由すると型を失う。ここで未知の値からコードだけを取り出す。
      files: ["src/rpc/client/index.ts"],
      rules: {
        "anti-slop/no-runtime-typeof": "off",
        "anti-slop/no-unknown-parameters": "off",
      },
    },
    {
      // Storybook の設定は knip が読み込んで評価する。`import.meta` の分割代入は
      // その評価で解決できず、設定が読めなくなって未使用ファイルの検出が止まる。
      files: ["**/.storybook/main.ts"],
      rules: { "prefer-destructuring": "off" },
    },
    {
      // __root の shell を外して器に描くためのテスト用 seam。routeTree は共有の
      // 生成物なので、テスト終了時に元へ戻すことを前提に差し替える。
      files: ["src/mocks/route.test-utils.tsx"],
      rules: { "landmines/no-imported-mutation": "off" },
    },
    ...storybookOverrides,
  ],
});
