import * as v from "valibot";
import type { TaskMeta } from "vite-plus/test";

const storyMetaSchema = v.object({
  reports: v.optional(v.array(v.object({ type: v.string() }))),
  storyId: v.string(),
});

/**
 * story テストの結果メタを読む。形が変わって読めないときは落とす
 * （読めないまま素通りさせると a11y チェックの保証が消えるため）。
 */
export const storyMeta = (meta: TaskMeta) => {
  const parsed = v.safeParse(storyMetaSchema, meta);

  if (!parsed.success) {
    throw new Error("story テストの結果から storyId を読めません");
  }

  return parsed.output;
};

/** story テストの結果に a11y のレポートがあるか。 */
export const hasA11yReport = (meta: ReturnType<typeof storyMeta>): boolean =>
  meta.reports?.some((report) => report.type === "a11y") ?? false;
