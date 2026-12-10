import type { ComponentProps } from "@solidjs/web";
import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { tagId } from "@turf-notes/domain";
import { createSignal } from "solid-js";
import { expect, screen, userEvent, within } from "storybook/test";
import { css } from "styled-system/css";

import { TagSection } from ".";
import preview from "../../../.storybook/preview";
import {
  addPendingTagIfNew,
  addTagId,
  removePendingTagAt,
  removeTagId,
} from "../../lib/draft";
import type { PendingTag } from "../../lib/draft";
import { tagLimitMessage } from "../../lib/validation";
import { TagPickerCore } from "../tag-picker/core";
import type { TagPickerProps } from "../tag-picker/core";

/** 一覧は固定。story は取得を持たない（器はアプリ側にある）。 */
const storyTags: TagSummary[] = [
  { id: tagId(1), kind: "horse", name: "ソダシ" },
  { id: tagId(2), kind: "person", name: "武豊" },
  { id: tagId(3), kind: "theme", name: "展開" },
];

const renderTagPicker = (props: TagPickerProps) => (
  <TagPickerCore allTags={storyTags} {...props} />
);

/** 選択と下書きタグは親が持つので、story では signal で受ける。 */
const Stateful = (props: ComponentProps<typeof TagSection>) => {
  const [selectedIds, setSelectedIds] = createSignal(props.selectedIds);

  const [pendingTags, setPendingTags] = createSignal<PendingTag[]>(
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
      pendingTags={pendingTags()}
      renderPicker={renderTagPicker}
      selectedIds={selectedIds()}
    />
  );
};

const meta = preview.meta({
  args: {
    errors: {},
    initialTags: [],
    triggerId: "tag-trigger",
    onAdd: () => {},
    onCreatePending: () => {},
    onRemove: () => {},
    onRemovePending: () => {},
    pendingTags: [],
    renderPicker: renderTagPicker,
    selectedIds: [],
  },
  component: TagSection,
  decorators: [
    (Story) => (
      <div class={css({ maxWidth: "320px", p: "24px" })}>
        <Story />
      </div>
    ),
  ],
  render: (args) => <Stateful {...args} />,
  title: "Components/MemoEditor/TagSection",
});

export default meta;

/** 新規。チップは無く、「＋ タグ」だけが並ぶ。 */
export const Empty = meta.story();

/** 既存メモ。付いているタグは一覧を引かずに出る。× で外せる。 */
export const ExistingMemo = meta.story({
  args: {
    initialTags: [
      { id: tagId(1), kind: "horse", name: "ソダシ" },
      { id: tagId(3), kind: "theme", name: "展開" },
    ],
    selectedIds: [tagId(1), tagId(3)],
  },
});

/** 保存前の下書きタグ。付いているタグと同じ列に並ぶ（保存するまでサーバーには作らない）。 */
export const WithPending = meta.story({
  args: {
    initialTags: [{ id: tagId(1), kind: "horse", name: "ソダシ" }],
    pendingTags: [{ kind: "horse", name: "イクイノックス" }],
    selectedIds: [tagId(1)],
  },
});

/** デスクトップ。＋ タグで Popover を開き、一覧から付ける。 */
export const AddFromList = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole("button", { name: "タグを追加" })
    );
    await userEvent.click(
      await screen.findByRole("checkbox", { name: /ソダシ/u })
    );

    await expect(
      canvas
        .getByRole("group", { name: "タグ" })
        .querySelectorAll("[aria-label$='を外す']").length
    ).toBe(1);
  },
});

/** 打ち込んで一致が無いときは、検索欄の真下に新規作成の行が出る。 */
export const CreateNew = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole("button", { name: "タグを追加" })
    );
    await userEvent.type(
      await screen.findByLabelText("タグを検索"),
      "イクイノックス{Enter}"
    );

    await expect(
      canvas
        .getByRole("group", { name: "タグ" })
        .querySelectorAll("[aria-label$='を外す']").length
    ).toBe(1);
  },
});

/**
 * モバイル幅。＋ タグは下から出る Sheet になる。
 * （viewport の global はテスト実行では iframe に効かないので、開いた状態は撮って確かめる）
 */
export const MobileSheet = meta.story({
  globals: { viewport: { value: "375-812" } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole("button", { name: "タグを追加" })
    );
  },
});

/** タグの上限。これ以上は積まず、理由を出す。 */
export const AtLimit = meta.story({
  args: { errors: { tags: tagLimitMessage } },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText(tagLimitMessage)
    ).toBeVisible();
  },
});
