import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { tagId } from "@turf-notes/domain";
import type { ComponentProps } from "react";
import { useState } from "react";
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
import type { TagPickerProps, TagPickerTag } from "../tag-picker/core";
import { TagPickerInlineCore } from "../tag-picker/inline";
import { TagPickerKindTabsCore } from "../tag-picker/kind-tabs";

/** 一覧は固定。story は取得を持たない（器はアプリ側にある）。 */
const storyTags: TagSummary[] = [
  { id: tagId(1), kind: "horse", name: "ソダシ" },
  { id: tagId(2), kind: "person", name: "武豊" },
  { id: tagId(3), kind: "theme", name: "展開" },
];

const renderTagPicker = (props: TagPickerProps) => (
  <TagPickerCore allTags={storyTags} {...props} />
);

/** 試作3案用。最終利用日時をずらし、最近順と種類の偏りが見えるようにする。 */
const richTags: TagPickerTag[] = [
  {
    id: tagId(1),
    kind: "horse",
    lastUsedAt: 100,
    memoCount: 5,
    name: "ソダシ",
  },
  {
    id: tagId(4),
    kind: "horse",
    lastUsedAt: 900,
    memoCount: 12,
    name: "イクイノックス",
  },
  {
    id: tagId(5),
    kind: "horse",
    lastUsedAt: 300,
    memoCount: 20,
    name: "ディープインパクト",
  },
  { id: tagId(2), kind: "person", lastUsedAt: 800, memoCount: 8, name: "武豊" },
  {
    id: tagId(6),
    kind: "person",
    lastUsedAt: 200,
    memoCount: 9,
    name: "ルメール",
  },
  { id: tagId(3), kind: "theme", lastUsedAt: 950, memoCount: 15, name: "展開" },
  { id: tagId(7), kind: "theme", lastUsedAt: 500, memoCount: 4, name: "血統" },
  { id: tagId(8), kind: "theme", lastUsedAt: 100, memoCount: 6, name: "G1" },
  { id: tagId(9), kind: "theme", lastUsedAt: 50, memoCount: 3, name: "馬場" },
];

const renderRichPicker = (props: TagPickerProps) => (
  <TagPickerCore allTags={richTags} {...props} />
);

const renderInlinePicker = (props: TagPickerProps) => (
  <TagPickerInlineCore allTags={richTags} {...props} />
);

const renderKindTabsPicker = (props: TagPickerProps) => (
  <TagPickerKindTabsCore allTags={richTags} {...props} />
);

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
    initialTags: [],
    triggerId: "tag-trigger",
    onAdd: () => {},
    onCreatePending: () => {},
    onRemove: () => {},
    onRemovePending: () => {},
    pendingTags: [],
    pickerShell: "auto",
    renderPicker: renderTagPicker,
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
        .getByRole("grid", { name: "タグ" })
        .querySelectorAll('[role="row"]').length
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
        .getByRole("grid", { name: "タグ" })
        .querySelectorAll('[role="row"]').length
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

/** 試作案1: インライン入力。開かず、欄の中で最近使ったタグから付ける。 */
export const PrototypeInline = meta.story({
  args: {
    initialTags: [{ id: tagId(1), kind: "horse", name: "ソダシ" }],
    pickerShell: "inline",
    renderPicker: renderInlinePicker,
    selectedIds: [tagId(1)],
    sourceText:
      "イクイノックスは展開に恵まれた。#ゴールドドルフィン も注目 #武豊。",
  },
});

/** 試作案1の入力中。一致が無いときは作成行と種類セレクタが出る。 */
export const PrototypeInlineCreate = meta.story({
  args: {
    initialTags: [{ id: tagId(1), kind: "horse", name: "ソダシ" }],
    pickerShell: "inline",
    renderPicker: renderInlinePicker,
    selectedIds: [tagId(1)],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.type(
      await canvas.findByRole("searchbox", { name: "タグを検索・追加" }),
      "ゴールドドルフィン"
    );
  },
});

/** 統一モーダル。デスクトップ・モバイルとも同じ中央Dialogで付け外しする。 */
export const PrototypeModal = meta.story({
  args: {
    initialTags: [{ id: tagId(1), kind: "horse", name: "ソダシ" }],
    pickerShell: "modal",
    renderPicker: renderInlinePicker,
    selectedIds: [tagId(1)],
    sourceText:
      "イクイノックスは展開に恵まれた。#ゴールドドルフィン も注目 #武豊。",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole("button", { name: "タグを追加" })
    );
  },
});

/** 統一モーダルの入力中。一致が無いときは作成ボタンと種類セレクタが出る。 */
export const PrototypeModalCreate = meta.story({
  args: {
    initialTags: [{ id: tagId(1), kind: "horse", name: "ソダシ" }],
    pickerShell: "modal",
    renderPicker: renderInlinePicker,
    selectedIds: [tagId(1)],
    sourceText:
      "イクイノックスは展開に恵まれた。#ゴールドドルフィン も注目 #武豊。",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole("button", { name: "タグを追加" })
    );
    await userEvent.type(
      await screen.findByLabelText("タグを検索・追加"),
      "ローズキングダム"
    );
  },
});

/** 試作案2: 直下ポップオーバー。開いて最近順の一覧から付ける。 */
export const PrototypePopover = meta.story({
  args: {
    initialTags: [{ id: tagId(1), kind: "horse", name: "ソダシ" }],
    pickerShell: "popover",
    renderPicker: renderRichPicker,
    selectedIds: [tagId(1)],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole("button", { name: "タグを追加" })
    );
  },
});

/** 試作案3: 種類タブ＋ポップオーバー。タブで絞り込み、作成時の種類にもする。 */
export const PrototypeKindTabs = meta.story({
  args: {
    initialTags: [{ id: tagId(1), kind: "horse", name: "ソダシ" }],
    pickerShell: "popover",
    renderPicker: renderKindTabsPicker,
    selectedIds: [tagId(1)],
  },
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
