import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { tagId } from "@turf-notes/domain";
import type { TagId } from "@turf-notes/domain";
import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { TagSection } from ".";
import { removeTagId } from "../../lib/draft";
import type { PendingTag } from "../../lib/draft";
import type { MemoDraftErrors } from "../../lib/validation";
import type { TagPickerProps } from "../tag-picker/inline";

const horseTag: TagSummary = { id: tagId(1), kind: "horse", name: "ソダシ" };
const themeTag: TagSummary = { id: tagId(3), kind: "theme", name: "展開" };

const noErrors: MemoDraftErrors = {};

/**
 * 中身はピッカー側のテストが見るので、ここでは殻と下書きの受け渡しだけを確かめる。
 * 4つの操作を全部ボタンにして、モーダル側の経路をそのまま叩けるようにする。
 */
const renderPicker = (props: TagPickerProps) => (
  <p>
    {`種類: ${props.kind}`}
    <button
      onClick={() => {
        props.onAddExisting({ id: tagId(9), kind: "person", name: "武豊" });
      }}
      type="button"
    >
      一覧から追加
    </button>
    <button
      onClick={() => {
        props.onCreatePending({ kind: "theme", name: "新タグ" });
      }}
      type="button"
    >
      新規を作る
    </button>
    <button
      onClick={() => {
        props.onRemoveExisting(tagId(9));
      }}
      type="button"
    >
      選んだのを外す
    </button>
    <button
      onClick={() => {
        props.onRemovePending(0);
      }}
      type="button"
    >
      保留を外す
    </button>
  </p>
);

/** 選択と下書きは親が持つ。テストでも同じ持ち方をする。 */
const Harness = ({
  errors = noErrors,
  initialTags,
  initialSelected,
  onApplyTags,
  onRemove,
  onRemovePending,
}: {
  errors?: MemoDraftErrors;
  initialTags: TagSummary[];
  initialSelected: TagId[];
  onApplyTags?: (next: { pendingTags: PendingTag[]; tagIds: TagId[] }) => void;
  onRemove?: (id: TagId) => void;
  onRemovePending?: (index: number) => void;
}) => {
  const [selectedIds, setSelectedIds] = useState<TagId[]>(initialSelected);

  const [pendingTags, setPendingTags] = useState<PendingTag[]>([
    { kind: "horse", name: "イクイノックス" },
  ]);

  return (
    <TagSection
      errors={errors}
      initialTags={initialTags}
      onApplyTags={
        onApplyTags ??
        ((next) => {
          setSelectedIds(next.tagIds);
          setPendingTags(next.pendingTags);
        })
      }
      onRemove={(id) => {
        setSelectedIds((prev) => removeTagId(prev, id));
        onRemove?.(id);
      }}
      onRemovePending={(index) => {
        setPendingTags((prev) => prev.filter((_, i) => i !== index));
        onRemovePending?.(index);
      }}
      pendingTags={pendingTags}
      renderPicker={renderPicker}
      selectedIds={selectedIds}
      triggerId="tag-trigger"
    />
  );
};

/** チップの × はホバー/フォーカスで出すため、押せるかどうかは要素を直接渡して確かめる。 */
const removeButton = (container: HTMLElement, name: string): HTMLElement => {
  const button = container.querySelector<HTMLElement>(
    `[aria-label="${name} を外す"]`
  );

  if (button === null) {
    throw new Error(`${name} を外すボタンがありません`);
  }

  return button;
};

describe("TagSection", () => {
  test("選択済みと保留のタグを同じ列に並べ、エラーが無ければ何も出さない", async () => {
    await render(
      <Harness
        initialSelected={[tagId(1), tagId(3)]}
        initialTags={[horseTag, themeTag]}
      />
    );

    await expect.element(page.getByText(/ソダシ/u)).toBeVisible();
    await expect.element(page.getByText(/展開/u)).toBeVisible();
    await expect.element(page.getByText(/イクイノックス/u)).toBeVisible();
    expect(page.getByRole("status").query()).toBeNull();
  });

  test("チップの × で選択済みのタグを外す", async () => {
    const onRemove = vi.fn<(id: TagId) => void>();

    const screen = await render(
      <Harness
        initialSelected={[tagId(1)]}
        initialTags={[horseTag]}
        onRemove={onRemove}
      />
    );

    await userEvent.click(removeButton(screen.container, "ソダシ"));

    expect(onRemove).toHaveBeenLastCalledWith(tagId(1));
    expect(page.getByText(/ソダシ/u).query()).toBeNull();
  });

  test("保留タグの × で、その位置を親に伝える", async () => {
    const onRemovePending = vi.fn<(index: number) => void>();

    const screen = await render(
      <Harness
        initialSelected={[]}
        initialTags={[]}
        onRemovePending={onRemovePending}
      />
    );

    await userEvent.click(removeButton(screen.container, "イクイノックス"));

    expect(onRemovePending).toHaveBeenLastCalledWith(0);
  });

  test("タグのエラーを出す", async () => {
    await render(
      <Harness
        errors={{ tags: "タグは8個までです" }}
        initialSelected={[]}
        initialTags={[]}
      />
    );

    await expect.element(page.getByText("タグは8個までです")).toBeVisible();
  });

  test("トリガーでピッカーを開き、中身は外から差し込んだものになる", async () => {
    await page.viewport(1280, 720);

    await render(<Harness initialSelected={[]} initialTags={[]} />);

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));

    await expect
      .element(page.getByRole("heading", { name: "タグを追加" }))
      .toBeVisible();
    await expect.element(page.getByText(/種類: theme/u)).toBeVisible();
  });

  test("ピッカーから付けたタグは、名前を覚えてチップに出す（同じタグは 1 つ）", async () => {
    await page.viewport(1280, 720);

    await render(<Harness initialSelected={[]} initialTags={[]} />);

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));
    await userEvent.click(page.getByRole("button", { name: "一覧から追加" }));
    await userEvent.click(page.getByRole("button", { name: "一覧から追加" }));

    await userEvent.click(page.getByRole("button", { name: "完了" }));

    expect(page.getByText(/武豊/u).elements()).toHaveLength(1);
  });

  test("スマートフォン幅でも中央ダイアログで開く", async () => {
    await page.viewport(390, 844);

    try {
      await render(<Harness initialSelected={[]} initialTags={[]} />);

      await userEvent.click(page.getByRole("button", { name: "タグを追加" }));

      await expect
        .element(page.getByRole("heading", { name: "タグを追加" }))
        .toBeVisible();
      await expect
        .element(page.getByRole("button", { name: "完了" }))
        .toBeVisible();
    } finally {
      await page.viewport(1280, 720);
    }
  });

  test("モーダルでは完了するまで外へ反映せず、完了でまとめて反映する", async () => {
    await page.viewport(1280, 720);

    await render(<Harness initialSelected={[]} initialTags={[]} />);

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));
    await userEvent.click(page.getByRole("button", { name: "一覧から追加" }));

    // 下書きの間は外のチップに出ない。
    expect(page.getByText(/武豊/u).query()).toBeNull();

    await userEvent.click(page.getByRole("button", { name: "完了" }));

    expect(page.getByText(/武豊/u).elements()).toHaveLength(1);
  });

  test("モーダルでは作成・付け外しも下書きに留まり、完了で一式が届く", async () => {
    await page.viewport(1280, 720);

    const applied: { pendingTags: PendingTag[]; tagIds: TagId[] }[] = [];

    await render(
      <Harness
        initialSelected={[]}
        initialTags={[]}
        onApplyTags={(next) => {
          applied.push(next);
        }}
      />
    );

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));
    await userEvent.click(page.getByRole("button", { name: "一覧から追加" }));
    await userEvent.click(page.getByRole("button", { name: "選んだのを外す" }));
    await userEvent.click(page.getByRole("button", { name: "新規を作る" }));
    await userEvent.click(page.getByRole("button", { name: "保留を外す" }));
    await userEvent.click(page.getByRole("button", { name: "完了" }));

    // 付けた1件は外し、下書きに元からあった保留タグも外れ、新規の1件だけが残る。
    expect(applied.at(-1)).toStrictEqual({
      pendingTags: [{ kind: "theme", name: "新タグ" }],
      tagIds: [],
    });
  });

  test("モーダルを×で閉じると下書きは破棄される", async () => {
    await page.viewport(1280, 720);

    await render(<Harness initialSelected={[]} initialTags={[]} />);

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));
    await userEvent.click(page.getByRole("button", { name: "一覧から追加" }));
    await userEvent.click(page.getByRole("button", { name: "閉じる" }));

    expect(page.getByText(/武豊/u).query()).toBeNull();
  });
});
