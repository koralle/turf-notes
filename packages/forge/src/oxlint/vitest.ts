import { defineConfig } from "oxlint";
import vitest from "ultracite/oxlint/vitest";

/**
 * `ultracite/oxlint/vitest` はルールを `overrides` で一括有効化するため、
 * `extends` する側からは個別ルールを上書きできない（プリセットの `overrides` が必ず勝つ）。
 * このリポジトリの規約と衝突するものだけを差し替えたプリセットを渡す。
 *
 * - `consistent-test-it`: 既定は `describe` 内で `it` を推奨するが、このリポジトリは `test` 固定。
 * - `prefer-to-be-truthy` / `prefer-to-be-falsy`: `toBe(true)` / `toBe(false)` を truthy へ
 *   丸めさせると、boolean を返す契約（API の応答、判定関数）が別の truthy 値に
 *   変わっても緑のままになる。
 * - `prefer-import-in-mock`: 自動修正が `vi.mock(import("..."))` へ書き換えるが、これは
 *   型付き overload になるため部分的な module mock が型検査を通らなくなる。
 * - `prefer-describe-function-title`: `describe` の見出しは文字列で書く。対象は valibot の
 *   スキーマのように関数でないものも多く、関数を渡す形に統一できない。
 * - `require-top-level-describe`: 1 ファイル 1 対象のテストは、ファイル全体を `describe` で
 *   包まずに共有の `beforeEach` と `test` を並べる（ファイル名が対象を示している）。
 * - `require-to-throw-message`: 投げる値は valibot の ValiError。文言は valibot の版で
 *   変わるので、テストを文言に結び付けない。
 * - `expect-expect`: 表明を `expect*` で始まるヘルパーにまとめたテストを、表明なしと数えない。
 * - `no-standalone-expect`: フィクスチャ付きの `test` を別ファイル（`*.fixture.ts`）から
 *   import すると、ルールがそのファイルの `test` 呼び出しをテストブロックと見なさない。
 *   名前で見るようにして、共有フィクスチャの形を許す（`test` 固定は上の `consistent-test-it`）。
 *   `test.prop` は `@fast-check/vitest` のプロパティベーステストで、`expect` はその中に書く。
 * - `padding-around-expect-groups`: 前提を置く `expect` と、行為を挟んだ次の `expect` は
 *   連続して書く（空行で区切ると、どこまでが 1 つの筋か読めなくなる）。
 */
export const vitestConfig = defineConfig({
  overrides: (vitest.overrides ?? []).map((override) => ({
    ...override,
    rules: {
      ...override.rules,
      "vitest/consistent-test-it": [
        "error",
        { fn: "test", withinDescribe: "test" },
      ],
      "vitest/expect-expect": ["error", { assertFunctionNames: ["expect*"] }],
      "vitest/no-standalone-expect": [
        "error",
        {
          additionalTestBlockFunctions: [
            "test",
            "test.each",
            "test.for",
            "test.prop",
          ],
        },
      ],
      "vitest/padding-around-expect-groups": "off",
      "vitest/prefer-import-in-mock": "off",
      "vitest/prefer-describe-function-title": "off",
      "vitest/prefer-to-be-falsy": "off",
      "vitest/prefer-to-be-truthy": "off",
      "vitest/require-to-throw-message": "off",
      "vitest/require-top-level-describe": "off",
    },
  })),
});
