import { tagId } from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import type { TagPickerTag } from ".";
import { TagPickerInlineCore } from ".";
import { addPendingTagIfNew, addTagId, removeTagId } from "../../../lib/draft";
import type { PendingTag } from "../../../lib/draft";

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
  tags = allTags,
}: {
  initialPending?: PendingTag[];
  initialSelected?: TagId[];
  onAddExisting?: (tag: TagPickerTag) => void;
  onCreatePending?: (tag: PendingTag) => void;
  onRemoveExisting?: (id: TagId) => void;
  showAttachedTags?: boolean;
  sourceText?: string;
  tags?: TagPickerTag[];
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
      button.textContent.trim()
    );

    const at = (label: string) =>
      names.findIndex((name) => name.includes(label));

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

  test("打つと候補行になり、押すと付き、もう一度押すと外れる", async () => {
    const onAddExisting = vi.fn<(tag: TagPickerTag) => void>();
    const onRemoveExisting = vi.fn<(id: TagId) => void>();

    await render(
      <Harness
        onAddExisting={onAddExisting}
        onRemoveExisting={onRemoveExisting}
      />
    );

    await userEvent.type(
      page.getByRole("searchbox", { name: "タグを検索・追加" }),
      "ソダシ"
    );
    await userEvent.click(page.getByRole("button", { name: "馬 ソダシ" }));

    expect(onAddExisting).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "ソダシ" })
    );

    // 付いた行をもう一度押すと外れる。
    await userEvent.click(page.getByRole("button", { name: "馬 ソダシ" }));

    expect(onRemoveExisting).toHaveBeenLastCalledWith(tagId(1));
  });

  test("候補に無い名前は作成ボタンで保留タグにでき、入力欄は空に戻る", async () => {
    const onCreatePending = vi.fn<(tag: PendingTag) => void>();

    await render(<Harness onCreatePending={onCreatePending} />);

    const search = page.getByRole("searchbox", { name: "タグを検索・追加" });

    await userEvent.type(search, "新種牡馬");
    await userEvent.click(
      page.getByRole("button", { name: "『新種牡馬』を作成" })
    );

    expect(onCreatePending).toHaveBeenLastCalledWith({
      kind: "theme",
      name: "新種牡馬",
    });
    await expect.element(search).toHaveValue("");
  });

  test("作成前に種類を選ぶと、その種類で作られる", async () => {
    const onCreatePending = vi.fn<(tag: PendingTag) => void>();

    await render(<Harness onCreatePending={onCreatePending} />);

    await userEvent.type(
      page.getByRole("searchbox", { name: "タグを検索・追加" }),
      "新種牡馬"
    );
    await userEvent.click(page.getByRole("button", { name: /種類/u }));
    await userEvent.click(page.getByRole("option", { name: "馬" }));
    await userEvent.click(
      page.getByRole("button", { name: "『新種牡馬』を作成" })
    );

    expect(onCreatePending).toHaveBeenLastCalledWith({
      kind: "horse",
      name: "新種牡馬",
    });
  });

  test("候補に無い名前は Enter でも作成できる", async () => {
    const onCreatePending = vi.fn<(tag: PendingTag) => void>();

    await render(<Harness onCreatePending={onCreatePending} />);

    await userEvent.type(
      page.getByRole("searchbox", { name: "タグを検索・追加" }),
      "新種牡馬{Enter}"
    );

    expect(onCreatePending).toHaveBeenLastCalledWith({
      kind: "theme",
      name: "新種牡馬",
    });
  });

  test("作れない名前で Enter しても何も起きない", async () => {
    const onCreatePending = vi.fn<(tag: PendingTag) => void>();
    const onAddExisting = vi.fn<(tag: TagPickerTag) => void>();

    await render(
      <Harness
        onAddExisting={onAddExisting}
        onCreatePending={onCreatePending}
      />
    );

    await userEvent.type(
      page.getByRole("searchbox", { name: "タグを検索・追加" }),
      `${"あ".repeat(33)}{Enter}`
    );

    expect(onCreatePending).not.toHaveBeenCalled();
    expect(onAddExisting).not.toHaveBeenCalled();
  });

  test("Enter 以外のキーでは確定しない", async () => {
    const onAddExisting = vi.fn<(tag: TagPickerTag) => void>();
    const onCreatePending = vi.fn<(tag: PendingTag) => void>();

    await render(
      <Harness
        onAddExisting={onAddExisting}
        onCreatePending={onCreatePending}
      />
    );

    const search = page.getByRole("searchbox", { name: "タグを検索・追加" });

    await userEvent.type(search, "新種牡馬");
    await userEvent.keyboard("{ArrowLeft}");

    expect(onCreatePending).not.toHaveBeenCalled();
    expect(onAddExisting).not.toHaveBeenCalled();
  });

  test("付いている保留タグは×で外せる", async () => {
    await render(
      <Harness
        initialPending={[{ kind: "person", name: "武豊" }]}
        showAttachedTags
      />
    );

    await userEvent.click(page.getByRole("button", { name: "武豊を外す" }));

    expect(page.getByRole("button", { name: "武豊を外す" }).query()).toBeNull();
  });

  test("本文の #既存タグ も候補に出て、押すと付く", async () => {
    const onAddExisting = vi.fn<(tag: TagPickerTag) => void>();

    await render(
      <Harness onAddExisting={onAddExisting} sourceText="#展開 が鍵" />
    );

    await userEvent.click(page.getByRole("button", { name: "主題 展開" }));

    expect(onAddExisting).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "展開" })
    );
  });

  test("一覧に無い id が選ばれていても落ちず、チップは出ない", async () => {
    await render(
      <Harness initialSelected={[tagId(99)]} showAttachedTags tags={[]} />
    );

    await expect.element(page.getByText("タグはまだありません")).toBeVisible();
    expect(page.getByText("付いているタグ").query()).toBeNull();
  });

  test("最近使ったタグが無く候補だけあるときは、候補だけ出す", async () => {
    await render(
      <Harness
        sourceText="#ソダシ #イクイノックス #展開"
        tags={[
          { id: tagId(1), kind: "horse", name: "ソダシ" },
          { id: tagId(4), kind: "horse", name: "イクイノックス" },
          { id: tagId(3), kind: "theme", name: "展開" },
        ]}
      />
    );

    await expect.element(page.getByText("本文の候補")).toBeVisible();
    expect(page.getByText("最近使ったタグ").query()).toBeNull();
  });

  test("最終利用日時が無いタグは、最近の並びで後ろになる", async () => {
    await render(
      <Harness
        tags={[
          { id: tagId(3), kind: "theme", name: "展開" },
          { id: tagId(1), kind: "horse", name: "ソダシ", lastUsedAt: 100 },
          {
            id: tagId(4),
            kind: "horse",
            name: "イクイノックス",
            lastUsedAt: 900,
          },
        ]}
      />
    );

    const names = [...document.querySelectorAll("button")].map((button) =>
      button.textContent.trim()
    );

    expect(names.findIndex((name) => name.includes("展開"))).toBeGreaterThan(
      names.findIndex((name) => name.includes("ソダシ"))
    );
  });

  test("#の新しい名前の候補は、もう一度押すと閉じる", async () => {
    await render(<Harness sourceText="#ゴールドドルフィン が注目された" />);

    const chip = page.getByRole("button", { name: "#ゴールドドルフィン" });

    await userEvent.click(chip);
    await expect
      .element(page.getByText("『ゴールドドルフィン』の種類"))
      .toBeVisible();

    await userEvent.click(chip);

    expect(page.getByText("『ゴールドドルフィン』の種類").query()).toBeNull();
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

  test("付いているタグだけがあるときは「タグはまだありません」を出さない", async () => {
    await render(
      <Harness
        initialPending={[{ kind: "theme", name: "新タグ" }]}
        showAttachedTags
        tags={[]}
      />
    );

    await expect.element(page.getByText("付いているタグ")).toBeVisible();
    expect(page.getByText("タグはまだありません").query()).toBeNull();
  });

  test("付いている保留タグと同じ名前を打つと、付いている旨を出す", async () => {
    await render(
      <Harness
        initialPending={[{ kind: "theme", name: "Abc" }]}
        showAttachedTags
      />
    );

    await userEvent.type(
      page.getByRole("searchbox", { name: "タグを検索・追加" }),
      "abc"
    );

    await expect
      .element(page.getByText("『Abc』はすでに付いています"))
      .toBeVisible();
    expect(page.getByRole("button", { name: /を作成$/u }).query()).toBeNull();
  });
});
