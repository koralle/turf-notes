import { tagId } from "@turf-notes/domain";
import type { ComponentProps } from "react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { css } from "styled-system/css";

import { TagSection } from ".";
import preview from "../../../../../.storybook/preview";
import {
  addPendingTagIfNew,
  addTagId,
  removePendingTagAt,
  removeTagId,
} from "../../lib/draft";
import type { PendingTag } from "../../lib/draft";
import { tagLimitMessage } from "../../lib/validation";

/** 選択と下書きタグは親が持つので、story では useState で受ける。 */
const Stateful = (props: ComponentProps<typeof TagSection>) => {
  const [selectedIds, setSelectedIds] = useState(props.selectedIds);

  const [pendingTags, setPendingTags] = useState<PendingTag[]>(
    props.pendingTags
  );

  return (
    <TagSection
      {...props}
      onAdd={(id) => {
        setSelectedIds((prev) => addTagId(prev, id));
      }}
      onCreatePending={(tag) => {
        setPendingTags((prev) => addPendingTagIfNew(prev, tag));
      }}
      onRemove={(id) => {
        setSelectedIds((prev) => removeTagId(prev, id));
      }}
      onRemovePending={(index) => {
        setPendingTags((prev) => removePendingTagAt(prev, index));
      }}
      pendingTags={pendingTags}
      selectedIds={selectedIds}
    />
  );
};

const meta = preview.meta({
  args: {
    errors: {},
    inputId: "new-tag",
    onAdd: () => {},
    onCreatePending: () => {},
    onRemove: () => {},
    onRemovePending: () => {},
    pendingTags: [],
    selectedIds: [],
  },
  component: TagSection,
  decorators: [
    (Story) => (
      <div className={css({ maxWidth: "320px", p: "24px" })}>
        <Story />
      </div>
    ),
  ],
  render: (args) => <Stateful {...args} />,
  title: "Components/MemoEditor/TagSection",
});

export default meta;

/** 何も選んでいない状態。候補（まだ選んでいないタグ）を押すと上に積まれる。 */
export const Empty = meta.story();

/** 選んだタグは × で外せる。候補からは消える。 */
export const Selected = meta.story({
  args: { selectedIds: [tagId(1), tagId(3)] },
});

/** 保存前の下書きタグ。選んだタグと同じ列に並ぶ（保存するまでサーバーには作らない）。 */
export const WithPending = meta.story({
  args: {
    pendingTags: [{ kind: "horse", name: "イクイノックス" }],
    selectedIds: [tagId(1)],
  },
});

/** Enter で打ち込んだタグを下書きに積む。IME の変換確定では積まない。 */
export const AddTypedTag = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("新しいタグ名");

    await userEvent.type(input, "イクイノックス{Enter}");

    await expect(
      canvas
        .getByRole("grid", { name: "タグ" })
        .querySelectorAll('[role="row"]').length
    ).toBe(1);
    await expect(input).toHaveValue("");
  },
});

/** タグの上限。これ以上は積まず、理由を出す。 */
export const AtLimit = meta.story({
  args: { errors: { tags: tagLimitMessage } },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText(tagLimitMessage)
    ).toBeVisible();
  },
});
