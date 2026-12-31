import { describe, expect, test } from "vite-plus/test";

import { pandaUiConfig, pandaWebConfig } from "./panda.ts";

// ルールの削除やカテゴリの取り違えは `pnpm check` を緑のまま通すので、期待値を固定する。
const configs = [
  { prefix: "panda-web", config: pandaWebConfig },
  { prefix: "panda-ui", config: pandaUiConfig },
] as const;

describe("Panda の Oxlint ルール", () => {
  test.each(configs)(
    "$prefix は色・角丸・影・グラデーションに prefer-token を効かせる",
    ({ prefix, config }) => {
      expect(config.rules?.[`${prefix}/prefer-token`]).toStrictEqual([
        "error",
        {
          categories: ["colors", "radii", "shadows", "gradients"],
          allow: [
            "[CanvasText]",
            "[Canvas]",
            "[Highlight]",
            "color-mix(in oklch, currentColor 12%, transparent)",
            "0",
          ],
        },
      ]);
    }
  );

  test.each(configs)(
    "$prefix はプリミティブなカラートークンを直に使わせない",
    ({ prefix, config }) => {
      expect(config.rules?.[`${prefix}/no-primitive-token`]).toStrictEqual([
        "error",
        {
          categories: ["colors"],
          allow: [
            "transparent",
            "colors.transparent",
            "bgOverlay",
            "colors.bgOverlay",
          ],
        },
      ]);
    }
  );
});
