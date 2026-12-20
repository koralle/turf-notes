import { EmptyState } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  component: EmptyState,
  title: "Components/EmptyState",
});

export const MemoList = meta.story({
  args: {
    children: "まだメモがありません。新規メモから始めてください。",
  },
});

export const RaceList = meta.story({
  args: { children: "このレースのメモはまだありません。" },
});
