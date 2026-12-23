import { defineConfig } from "oxlint";
import type { OxlintConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import vitest from "ultracite/oxlint/vitest";

/**
 * `ultracite/oxlint/landmines` は 0.3 系のサブパス（`@interfere/landmines/structure` など）で
 * プラグインを宣言しており、1 プラグインに統合された 0.4 系では oxlint が設定を読めない。
 * プリセットが有効にしていたルールだけを、0.4 系のルール名で宣言する。
 */
const landminesPlugin = {
  name: "landmines",
  specifier: "@interfere/landmines",
};

const landminesPreset: OxlintConfig = {
  jsPlugins: [landminesPlugin],
  rules: {
    "landmines/colocated-tests": "error",
    "landmines/no-comments": ["error", { allow: ["WARNING", "SAFETY"] }],
    "landmines/no-explicit-return-types": "error",
    "landmines/no-fixed-sleep": "error",
    "landmines/no-flake-masking": "error",
    "landmines/no-test-doubles": "error",
    "landmines/no-unsignaled-poll": "error",
    "landmines/package-exports": "error",
    "landmines/strict-msw": "error",
    "landmines/test-file-names": "error",
  },
};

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
const vitestPreset: OxlintConfig = {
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
};

/**
 * Oxlint は `extends` した設定の `ignorePatterns` を継承しない。
 * そのため `createOxlintConfig` がこの配列を必ず設定に含める。
 *
 * パターンは設定ファイルの位置に依存しない glob で定義する。
 */
const ignorePatterns = [
  ...(core.ignorePatterns ?? []),
  "**/.agents/skills/**",
  "**/postcss.config.cjs",
  "**/styled-system/**",
];

/**
 * テストとメンテナンススクリプト向けの緩和。`extends` する側のディレクトリに
 * 依存しない glob にする。
 */
const testFiles = ["**/*.test.ts", "**/scripts/**/*.ts"];

const oxlintConfig = defineConfig({
  // Oxlint の既定は correctness を warning で有効にする。warning は `pnpm check` を落とさないので、
  // プリセットが名前で指定していない correctness ルール（新しい版で増える分を含む）も error にする。
  categories: { correctness: "deny" },
  // react / tanstack は apps/web/lint.ts が受け持つ（React を使うのは web だけ）。
  // landmines は「エージェントが green にするための近道」を止める opt-in プリセット。
  // anti-slop は、それとは別の角度から「分かったふり」を止めるプリセット（型の緩め方と
  // 読みにくい詰め込みを禁止する）。どちらも apps に閉じず、パッケージ全体に効かせる。
  extends: [core, vitestPreset, landminesPreset, antiSlop],
  // Knip は `jsPlugins` をルート設定からしか読まないため、プリセット分も並べる。
  jsPlugins: [
    landminesPlugin,
    ...antiSlop.jsPlugins,
    {
      name: "turf-notes",
      specifier: "@turf-notes/oxlint-plugin",
    },
  ],
  overrides: [
    {
      files: ["**/*.test.{ts,tsx}"],
      rules: {
        "turf-notes/no-for-in-test": "error",
      },
    },
    {
      files: testFiles,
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
      files: ["**/*.stories.{ts,tsx}"],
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
    {
      // パース結果を型レベルで readonly にする変換。readonly は型にしか現れないため、
      // 実行時の値は入力と同一で、valibot の検証では示せない。
      files: ["**/packages/domain/src/readonly.ts"],
      rules: { "typescript/no-unsafe-type-assertion": "off" },
    },
  ],
  rules: {
    // 契約スキーマのバレルは意図して持つ（domain の再エクスポートを含むため既定の100では足りない）。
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
});

type CreateOxlintConfigOptions = Omit<
  OxlintConfig,
  "extends" | "ignorePatterns"
> & {
  /** 追加で有効にしたいプリセット。共通設定の後ろに連結される。 */
  extends?: OxlintConfig["extends"];
};

/**
 * パッケージごとの設定を作る。`extends` と共通 `ignorePatterns` を必ず含むため、
 * 呼び出し側は差分だけを渡せばよい（`ignorePatterns` の再宣言漏れを防ぐ）。
 *
 * ルートの vite.config.ts が lint ブロックとして取り込む。
 * 全パッケージに効かせたい設定はここ（forge）に置くこと。
 */
export const createOxlintConfig = ({
  extends: presets = [],
  ...rest
}: CreateOxlintConfigOptions = {}) =>
  defineConfig({
    extends: [oxlintConfig, ...presets],
    ignorePatterns,
    ...rest,
  });
