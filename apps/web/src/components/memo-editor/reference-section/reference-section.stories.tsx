import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { memoId } from "@turf-notes/domain";

import { ReferenceSection } from ".";

const meta = {
  component: ReferenceSection,
  parameters: { layout: "padded" },
  title: "Components/MemoEditor/ReferenceSection",
} satisfies Meta<typeof ReferenceSection>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {
  // 参照の追加・削除は story では何もしない。
};

const links = [
  {
    heading: "三連複の1点あたりの金額が多すぎる",
    id: memoId("01a175cd-b66d-7d8c-ab56-99e9e46cfefc"),
  },
  {
    heading: "武豊の騎乗",
    id: memoId("01a175cd-b68d-7d8c-ab56-99e9e46cfefd"),
  },
];

/** 参照が2つある状態。検索欄に入力すると候補が出る。 */
export const WithLinks: Story = {
  args: { links, memoId: undefined, onAdd: noop, onRemove: noop },
};

/** 参照なし。検索欄だけが出る。 */
export const Empty: Story = {
  args: { links: [], memoId: undefined, onAdd: noop, onRemove: noop },
};
