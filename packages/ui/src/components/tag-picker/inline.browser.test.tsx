import { tagId } from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { addPendingTagIfNew, addTagId, removeTagId } from "../../lib/draft";
import type { PendingTag } from "../../lib/draft";
import type { TagPickerTag } from "./inline";
import { TagPickerInlineCore } from "./inline";

const allTags: TagPickerTag[] = [
  { id: tagId(1), kind: "horse", lastUsedAt: 100, name: "ソダシ" },
  { id: tagId(4), kind: "horse", lastUsedAt: 900, name: "イクイノックス" },
  { id: tagId(3), kind: "theme", lastUsedAt: 950, name: "展開" },
];

const Harness = ({
  initialPending,
  initialSelected,
  onAddExisting,
  onCreatePending,
  onRemoveExisting,
  showAttachedTags,
  sourceText,
}: {
  initialPending?: PendingTag[];
  initialSelected?: TagId[];
  onAddExisting?: (tag: TagPickerTag) => void;
  onCreatePending?: (tag: PendingTag) => void;
  onRemoveExisting?: (id: TagId) => void;
  showAttachedTags?: boolean;
  sourceText?: string;
}) => {
  const [selectedIds, setSelectedIds] = useState<TagId[]>(
    initialSelected ?? []
  );

  const [pendingTags, setPendingTags] = useState<PendingTag[]>(
    initialPending ?? []
  );

  const [kind, setKind] = useState<TagKind>("theme");

  return (
    <TagPickerInlineCore
      allTags={allTags}
      kind={kind}
      onAddExisting={(tag) => {
        setSelectedIds((prev) => addTagId(prev, tag.id));
        onAddExisting?.(tag);
      }}
      onCreatePending={(tag) => {
        setPendingTags((prev) => addPendingTagIfNew(prev, tag));
        onCreatePending?.(tag);
      }}
      onKindChange={setKind}
      onRemoveExisting={(id) => {
        setSelectedIds((prev) => removeTagId(prev, id));
        onRemoveExisting?.(id);
      }}
      onRemovePending={(index) => {
        setPendingTags((prev) => prev.filter((_, i) => i !== index));
      }}
      pendingTags={pendingTags}
      selectedIds={selectedIds}
      showAttachedTags={showAttachedTags}
      sourceText={sourceText}
    />
  );
};

describe("TagPickerInlineCore", () => {
  test("32 文字を超えると入力欄とエラーが連携する", async () => {
    await render(<Harness />);

    await userEvent.type(
      page.getByRole("searchbox", { name: "タグを検索・追加" }),
      "あ".repeat(33)
    );

    await expect
      .element(page.getByText("タグ名は32文字までです"))
      .toBeVisible();

    const input = page
      .getByRole("searchbox", { name: "タグを検索・追加" })
      .element();

    const errorId = page.getByText("タグ名は32文字までです").element().id;

    expect(errorId).not.toBe("");
    expect(input.getAttribute("aria-describedby")).toBe(errorId);
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  test("空欄では最終利用日時の新しい順に最近チップを出し、押すと付く", async () => {
    const onAddExisting = vi.fn<(tag: TagPickerTag) => void>();

    await render(<Harness onAddExisting={onAddExisting} />);

    await expect.element(page.getByText("最近使ったタグ")).toBeVisible();

    const names = [...document.querySelectorAll("button")].map((button) =>
      button.textContent?.trim()
    );

    const at = (label: string) =>
      names.findIndex((name) => name?.includes(label));

    // 展開(950) の方が イクイノックス(900) より前。
    expect(at("展開")).toBeLessThan(at("イクイノックス"));

    await userEvent.click(page.getByRole("button", { name: /展開/u }));

    expect(onAddExisting).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "展開" })
    );
  });

  test("打つと候補行になり、完全一致で Enter すると既存タグが付く", async () => {
    const onAddExisting = vi.fn<(tag: TagPickerTag) => void>();

    await render(<Harness onAddExisting={onAddExisting} />);

    const search = page.getByRole("searchbox", { name: "タグを検索・追加" });

    await userEvent.type(search, "イクイノックス{Enter}");

    expect(onAddExisting).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "イクイノックス" })
    );
    await expect.element(search).toHaveValue("");
  });

  test("本文に出てくる既存タグが候補に出て、押すと付く", async () => {
    const onAddExisting = vi.fn<(tag: TagPickerTag) => void>();

    await render(
      <Harness
        onAddExisting={onAddExisting}
        sourceText="イクイノックスは展開に恵まれた"
      />
    );

    await expect.element(page.getByText("本文の候補")).toBeVisible();
    // 種類アイコンの sr-only 名前込みで「主題 展開」が候補ボタン。× は別ボタン。
    await userEvent.click(page.getByRole("button", { name: "主題 展開" }));

    expect(onAddExisting).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "展開" })
    );
  });

  test("候補は×で外せる", async () => {
    await render(<Harness sourceText="イクイノックスは展開に恵まれた" />);

    await userEvent.click(
      page.getByRole("button", { name: "展開を候補から外す" })
    );

    expect(
      page.getByRole("button", { name: "展開を候補から外す" }).query()
    ).toBeNull();
  });

  test("#の新しい名前は候補から種類を選んで作れる", async () => {
    const onCreatePending = vi.fn<(tag: PendingTag) => void>();

    await render(
      <Harness
        onCreatePending={onCreatePending}
        sourceText="#ゴールドドルフィン が注目された"
      />
    );

    await userEvent.click(
      page.getByRole("button", { name: "#ゴールドドルフィン" })
    );
    await userEvent.click(page.getByRole("button", { name: /種類を選ぶ/u }));
    await userEvent.click(page.getByRole("option", { name: "馬" }));

    expect(onCreatePending).toHaveBeenLastCalledWith({
      kind: "horse",
      name: "ゴールドドルフィン",
    });
  });

  test("付いているタグが先頭に出て、×で外せる（モーダル初期状態）", async () => {
    const onRemoveExisting = vi.fn<(id: TagId) => void>();

    await render(
      <Harness
        initialPending={[{ kind: "horse", name: "イクイノックス" }]}
        initialSelected={[tagId(1)]}
        onRemoveExisting={onRemoveExisting}
        showAttachedTags
      />
    );

    await expect.element(page.getByText("付いているタグ")).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "ソダシを外す" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "イクイノックスを外す" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "ソダシを外す" }));

    expect(onRemoveExisting).toHaveBeenLastCalledWith(tagId(1));
  });
});
