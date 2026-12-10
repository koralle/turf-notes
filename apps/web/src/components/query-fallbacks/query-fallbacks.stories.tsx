import { LoadFailed, Loading } from "@turf-notes/ui-react";

import { MissingMemo } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  component: Loading,
  title: "Components/QueryFallbacks",
});

/** loader が温めるまでの待ち。温めた直後は出ない（ADR-0006）。 */
export const LoadingState = meta.story();

/** 取得が失敗したとき。再試行の入口を持つ。 */
export const LoadFailedState = meta.story({
  render: () => <LoadFailed onRetry={() => {}} />,
});

/** メモが無いとき。再試行ではなくホームへの道を出す。 */
export const MissingMemoState = meta.story({
  render: () => <MissingMemo />,
});
