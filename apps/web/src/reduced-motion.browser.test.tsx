import { Button } from "@turf-notes/ui";
import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

// このテストは vitest.config.ts の browser-reduced-motion プロジェクトで
// Playwright の contextOptions.reducedMotion="reduce" を付けて実行する。
describe("prefers-reduced-motion", () => {
  test("エミュレーション下では移行時間が実質0になり、最終状態が表示される", async () => {
    expect(matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true);

    const screen = await render(<Button>保存</Button>);
    const button = screen.getByRole("button", { name: "保存" }).element();

    await expect
      .element(screen.getByRole("button", { name: "保存" }))
      .toBeVisible();
    // globalCss の 0.01ms !important が utilities の durations.fastest (70ms) に勝つこと。
    expect(
      Number(getComputedStyle(button).transitionDuration.replace(/s$/u, ""))
    ).toBeLessThan(0.001);
  });
});
