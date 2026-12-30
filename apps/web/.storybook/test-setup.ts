import { afterEach, expect } from "vite-plus/test";

import { hasA11yReport, storyMeta } from "./a11y-report";

/**
 * story テストが a11y チェックを素通りしないようにする。
 * axe が走らないとテスト結果の reports に a11y のレポートが入らない。
 */
afterEach((context) => {
  if (context.task.result?.state === "fail") {
    return;
  }

  const meta = storyMeta(context.task.meta);

  expect(
    hasA11yReport(meta),
    `${meta.storyId} の a11y チェックが実行されていません`
  ).toBe(true);
});
