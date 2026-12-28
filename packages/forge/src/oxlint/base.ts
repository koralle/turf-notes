import { defineConfig } from "oxlint";

import { scriptFiles, storyFiles, testFiles } from "./shared.ts";

export const baseConfig = defineConfig({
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
  rules: {
    // 契約スキーマのバレルは意図して持つ（domain の再エクスポートを含むため既定の 100 では足りない）。
    // サブパス export で回避すると公開面が概念ごとに非対称になるので、閾値側で受ける。
    "oxc/no-barrel-file": ["error", { threshold: 150 }],
    // コールバックを Promise へ書き換える前提のルール。TanStack Query の
    // コールバック API と Better Auth のフックは callback 前提で、書き換えると
    // 呼び出し側の設計が変わるため無効。
    "promise/prefer-await-to-callbacks": "off",
  },
});
