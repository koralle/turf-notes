import { EmptyState } from ".";
import preview from "../../../.storybook/preview";
import { buttonClass } from "../button";

const meta = preview.meta({
  component: EmptyState,
  title: "Components/EmptyState",
});

export const MemoList = meta.story({
  args: {
    children: "まだメモがありません。",
  },
});

export const RaceList = meta.story({
  args: { children: "このレースのメモはまだありません。" },
});

/** 文言の下に導線を置く。ホームの空状態はこれで新規作成を出す。 */
export const WithAction = meta.story({
  args: {
    action: (
      <a className={buttonClass()} href="/memos/new">
        新規メモ
      </a>
    ),
    children: "まだメモがありません。",
  },
});
