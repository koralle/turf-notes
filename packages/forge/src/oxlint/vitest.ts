import { defineConfig } from "oxlint";
import vitest from "ultracite/oxlint/vitest";

// ultracite/oxlint/vitest は overrides でルールを有効にするため、extends 側からは
// 上書きできない（プリセットの error が勝つ）。
export const vitestConfig = defineConfig({
  overrides: (vitest.overrides ?? []).map((override) => ({
    ...override,
    rules: {
      ...override.rules,
      // このリポジトリは describe 内も test 固定だが、既定は it を推奨する。
      "vitest/consistent-test-it": [
        "error",
        { fn: "test", withinDescribe: "test" },
      ],
      // 表明を expect* ヘルパーにまとめるため。
      "vitest/expect-expect": ["error", { assertFunctionNames: ["expect*"] }],
      // 共有フィクスチャ（*.fixture.ts）の test と test.prop を許すため。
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
      // 空行で区切ると、どこまでが 1 つの筋か読めなくなるため。
      "vitest/padding-around-expect-groups": "off",
      // 自動修正の vi.mock(import(...)) は部分モックを型検査で落とすため。
      "vitest/prefer-import-in-mock": "off",
      // valibot スキーマなど関数でない対象もあり、見出しは文字列で書くため。
      "vitest/prefer-describe-function-title": "off",
      // truthy/falsy へ丸めると boolean を返す契約の検査が緩むため。
      "vitest/prefer-to-be-falsy": "off",
      "vitest/prefer-to-be-truthy": "off",
      // ValiError の文言は valibot の版で変わるため。
      "vitest/require-to-throw-message": "off",
      // 1 ファイル 1 対象はファイル名で示し、describe を省くため。
      "vitest/require-top-level-describe": "off",
    },
  })),
});
