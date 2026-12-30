import { describe, expect, test } from "vite-plus/test";
import type { TaskMeta } from "vite-plus/test";

import { hasA11yReport, storyMeta } from "./a11y-report";

const meta = (value: unknown): TaskMeta => value as TaskMeta;

describe("storyMeta", () => {
  test("story の結果メタから storyId と reports を読む", () => {
    const result = storyMeta(
      meta({
        reports: [{ type: "a11y" }],
        storyId: "components-button--primary",
      })
    );

    expect(result).toStrictEqual({
      reports: [{ type: "a11y" }],
      storyId: "components-button--primary",
    });
  });

  test("storyId が無ければ落とす", () => {
    expect(() => storyMeta(meta({ reports: [] }))).toThrow();
  });
});

describe("hasA11yReport", () => {
  test("a11y レポートがあれば true", () => {
    expect(
      hasA11yReport(
        storyMeta(
          meta({
            reports: [{ type: "a11y" }],
            storyId: "components-button--primary",
          })
        )
      )
    ).toBe(true);
  });

  test("a11y レポートが無ければ false", () => {
    expect(
      hasA11yReport(
        storyMeta(
          meta({
            reports: [{ type: "other" }],
            storyId: "components-button--primary",
          })
        )
      )
    ).toBe(false);
    expect(
      hasA11yReport(storyMeta(meta({ storyId: "components-button--primary" })))
    ).toBe(false);
  });
});
