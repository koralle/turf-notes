import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { tagId } from "@turf-notes/domain";

import { TagSection } from ".";

const meta = {
  component: TagSection,
  parameters: { layout: "padded" },
  title: "Components/MemoEditor/TagSection",
} satisfies Meta<typeof TagSection>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {
  // 選択と未保存タグの操作は story では何もしない。
};

/** 既存タグを選んだ状態。検索欄に入力すると候補が出る。 */
export const Selected: Story = {
  args: {
    onAdd: noop,
    onCreatePending: noop,
    onRemove: noop,
    onRemovePending: noop,
    pendingTags: [],
    selectedIds: [tagId(1)],
  },
};

/** 保存前のタグ（未保存）と既存タグが混ざった状態。 */
export const WithPending: Story = {
  args: {
    onAdd: noop,
    onCreatePending: noop,
    onRemove: noop,
    onRemovePending: noop,
    pendingTags: [{ kind: "horse", name: "ドウデュース" }],
    selectedIds: [tagId(1), tagId(3)],
  },
};

/** 何も選んでいない状態。候補は検索欄に入力してから出る。 */
export const Empty: Story = {
  args: {
    onAdd: noop,
    onCreatePending: noop,
    onRemove: noop,
    onRemovePending: noop,
    pendingTags: [],
    selectedIds: [],
  },
};
