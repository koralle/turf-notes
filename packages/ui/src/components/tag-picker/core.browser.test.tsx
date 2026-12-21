import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { tagId } from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { addPendingTagIfNew, addTagId, removeTagId } from "../../lib/draft";
import type { PendingTag } from "../../lib/draft";
import { TagPickerCore } from "./core";

const allTags: TagSummary[] = [
  { id: tagId(1), kind: "horse", name: "ソダシ" },
  { id: tagId(2), kind: "person", name: "武豊" },
  { id: tagId(3), kind: "theme", name: "展開" },
  { id: tagId(4), kind: "theme", name: "G1" },
];

const noPending: PendingTag[] = [];
const noSelected: TagId[] = [];

/** 選択と下書きと種類は親が持つ。テストでも同じ持ち方をする。 */
const Harness = ({
  initialPending = noPending,
  initialSelected = noSelected,
  onAddExisting,
  onCreatePending,
  onKindChange,
  onRemoveExisting,
  onRemovePending,
  tags = allTags,
}: {
  initialPending?: PendingTag[];
  initialSelected?: TagId[];
  onAddExisting?: (tag: TagSummary) => void;
  onCreatePending?: (tag: PendingTag) => void;
  onKindChange?: (kind: TagKind) => void;
  onRemoveExisting?: (id: TagId) => void;
  onRemovePending?: (index: number) => void;
  tags?: TagSummary[];
}) => {
  const [selectedIds, setSelectedIds] = useState<TagId[]>(initialSelected);
  const [pendingTags, setPendingTags] = useState<PendingTag[]>(initialPending);
  const [kind, setKind] = useState<TagKind>("theme");

  return (
    <TagPickerCore
      allTags={tags}
      kind={kind}
      onAddExisting={(tag) => {
        setSelectedIds((prev) => addTagId(prev, tag.id));
        onAddExisting?.(tag);
      }}
      onCreatePending={(tag) => {
        setPendingTags((prev) => addPendingTagIfNew(prev, tag));
        onCreatePending?.(tag);
      }}
      onKindChange={(next) => {
        setKind(next);
        onKindChange?.(next);
      }}
      onRemoveExisting={(id) => {
        setSelectedIds((prev) => removeTagId(prev, id));
        onRemoveExisting?.(id);
      }}
      onRemovePending={(index) => {
        setPendingTags((prev) => prev.filter((_, i) => i !== index));
        onRemovePending?.(index);
      }}
      pendingTags={pendingTags}
      selectedIds={selectedIds}
    />
  );
};

const search = () => page.getByRole("searchbox", { name: "タグを検索" });

const row = (name: string) =>
  page.getByRole("checkbox", { name: new RegExp(name, "u") });

const createButton = () => page.getByRole("button", { name: /を作成/u });

/** チェックボックス本体は visually hidden なので、行のラベル（名前）を押す。 */
const toggle = (name: string) => page.getByText(name, { exact: true });

describe("TagPickerCore", () => {
  test("一覧を出し、付いているタグを上に集める", async () => {
    await render(<Harness initialSelected={[tagId(2)]} />);

    await expect.element(row("武豊")).toBeChecked();
    await expect.element(row("ソダシ")).not.toBeChecked();
    await expect
      .element(page.getByRole("checkbox").first())
      .toHaveAccessibleName(/武豊/u);
  });

  test("検索語を含むタグだけに絞る", async () => {
    await render(<Harness />);

    await userEvent.type(search(), "ソ");

    await expect.element(row("ソダシ")).toBeVisible();
    expect(row("武豊").query()).toBeNull();
  });

  test("全角半角と大文字小文字を正規化して一致させる", async () => {
    await render(<Harness />);

    // 半角カタカナも NFKC で同じ名前として扱う。
    await userEvent.type(search(), "ｿﾀﾞｼ");
    await expect.element(row("ソダシ")).toBeVisible();

    await userEvent.clear(search());
    await userEvent.type(search(), "g1");
    await expect.element(row("G1")).toBeVisible();
  });

  test("入力があって一致が無いときだけ作成行を出す", async () => {
    await render(<Harness />);

    expect(createButton().query()).toBeNull();

    await userEvent.type(search(), "イクイノックス");

    await expect
      .element(page.getByRole("button", { name: "『イクイノックス』を作成" }))
      .toBeVisible();
  });

  test("既存・保留に同じ名前があれば作成行を出さない", async () => {
    await render(
      <Harness initialPending={[{ kind: "horse", name: "イクイノックス" }]} />
    );

    await userEvent.type(search(), "ｲｸｲﾉｯｸｽ");

    expect(createButton().query()).toBeNull();
  });

  test("32 文字を超える名前は作らず、理由をその場に出す", async () => {
    await render(<Harness />);

    await userEvent.type(search(), "あ".repeat(33));

    await expect
      .element(page.getByText("タグ名は32文字までです"))
      .toBeVisible();
    expect(createButton().query()).toBeNull();
  });

  test("作成すると親に渡り、入力が空に戻って入力欄にフォーカスが戻る", async () => {
    const onCreatePending = vi.fn<(tag: PendingTag) => void>();

    await render(<Harness onCreatePending={onCreatePending} />);

    await userEvent.type(search(), "イクイノックス");
    await userEvent.click(createButton());

    expect(onCreatePending).toHaveBeenLastCalledWith({
      kind: "theme",
      name: "イクイノックス",
    });
    await expect.element(search()).toHaveValue("");
    await expect.element(search()).toHaveFocus();
  });

  test("Enter でも作れる（検索欄の Enter は作成に使う）", async () => {
    const onCreatePending = vi.fn<(tag: PendingTag) => void>();

    await render(<Harness onCreatePending={onCreatePending} />);

    await userEvent.type(search(), "イクイノックス{Enter}");

    expect(onCreatePending).toHaveBeenCalledOnce();
    await expect.element(row("イクイノックス")).toBeChecked();
  });

  test("Enter で完全一致する既存タグを付けられる（作成にはならない）", async () => {
    const onAddExisting = vi.fn<(tag: TagSummary) => void>();
    const onCreatePending = vi.fn<(tag: PendingTag) => void>();

    await render(
      <Harness
        onAddExisting={onAddExisting}
        onCreatePending={onCreatePending}
      />
    );

    await userEvent.type(search(), "ソダシ{Enter}");

    expect(onAddExisting).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "ソダシ" })
    );
    expect(onCreatePending).not.toHaveBeenCalled();
    await expect.element(row("ソダシ")).toBeChecked();
    await expect.element(search()).toHaveValue("");
  });

  test("既存タグのチェックで付け外しが親に伝わる", async () => {
    const onAddExisting = vi.fn<(tag: TagSummary) => void>();
    const onRemoveExisting = vi.fn<(id: TagId) => void>();

    await render(
      <Harness
        onAddExisting={onAddExisting}
        onRemoveExisting={onRemoveExisting}
      />
    );

    await userEvent.click(toggle("ソダシ"));
    expect(onAddExisting).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "ソダシ" })
    );

    await userEvent.click(toggle("ソダシ"));
    expect(onRemoveExisting).toHaveBeenLastCalledWith(tagId(1));
  });

  test("保留タグのチェックを外すと、その位置が親に伝わる", async () => {
    const onRemovePending = vi.fn<(index: number) => void>();

    await render(
      <Harness
        initialPending={[
          { kind: "horse", name: "ソダシ" },
          { kind: "theme", name: "イクイノックス" },
        ]}
        onRemovePending={onRemovePending}
      />
    );

    await userEvent.click(toggle("イクイノックス"));

    expect(onRemovePending).toHaveBeenLastCalledWith(1);
  });

  test("種類のセレクトは作成行の中だけに出て、選ぶと親に伝わる", async () => {
    const onKindChange = vi.fn<(kind: TagKind) => void>();

    const screen = await render(<Harness onKindChange={onKindChange} />);

    expect(screen.getByRole("button", { name: /種類/u }).query()).toBeNull();

    await userEvent.type(search(), "イクイノックス");
    await userEvent.click(screen.getByRole("button", { name: /種類/u }));
    await userEvent.click(page.getByRole("option", { name: "馬" }));

    expect(onKindChange).toHaveBeenLastCalledWith("horse");
  });

  test("タグが 1 件も無いときは、その旨を出す", async () => {
    await render(<Harness tags={[]} />);

    await expect.element(page.getByText("タグはまだありません")).toBeVisible();
  });
});
