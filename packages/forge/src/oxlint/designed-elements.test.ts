import { describe, expect, test } from "vite-plus/test";

import { lintConfig } from "./index.ts";

// ルールの削除や除外の取り違えは `pnpm check` を緑のまま通すので、期待値を固定する。
const targets = (lintConfig.overrides ?? []).filter(
  (override) =>
    Array.isArray(override.files) &&
    override.files.some((file) => file.endsWith("/**/*.tsx")) &&
    override.rules?.["react/forbid-elements"] !== undefined
);

describe("react/forbid-elements", () => {
  test("web と ui の .tsx で素の要素を止める", () => {
    expect(targets.map((target) => target.files)).toStrictEqual([
      ["apps/web/**/*.tsx"],
      ["packages/ui/**/*.tsx"],
    ]);
  });

  test("テストと stories は対象外", () => {
    for (const target of targets) {
      // plugins はここでしか登録されない。消すとルールが黙って効かなくなる。
      expect(target.plugins).toContain("react");
      expect(target.excludeFiles).toStrictEqual([
        "**/*.test.tsx",
        "**/*.stories.tsx",
      ]);
      expect(target.rules?.["react/forbid-elements"]).toMatchObject([
        "error",
        {
          forbid: [
            { element: "button" },
            { element: "dialog" },
            { element: "input" },
          ],
        },
      ]);
    }
  });
});
