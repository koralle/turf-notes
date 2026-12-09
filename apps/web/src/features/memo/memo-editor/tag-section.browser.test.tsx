import { QueryClientProvider } from "@tanstack/react-query";
import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { tagId } from "@turf-notes/domain";
import type { TagId } from "@turf-notes/domain";
import {
  TagSection,
  addPendingTagIfNew,
  addTagId,
  removePendingTagAt,
  removeTagId,
  tagLimitMessage,
} from "@turf-notes/ui-react";
import type {
  TagPickerProps,
  MemoDraftErrors,
  PendingTag,
} from "@turf-notes/ui-react";
import { useState } from "react";
import { network } from "virtual:msw";
import { beforeEach, describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

import { defaultTags, mockImpl, rpcMockHandler } from "../../../mocks/rpc";
import { createAppQueryClient } from "../../../rpc/query-client";
import { TagPicker } from "./components/tag-picker";

/** 既存メモに付いているタグ（memo.tags 相当）。一覧を取りに行かずにこれを出す。 */
const memoTag: TagSummary = { id: tagId(2), kind: "person", name: "武豊" };

/** 一覧を取りに行った回数。開くまで 0 のままであることを見る。 */
let listCalls = 0;

beforeEach(() => {
  listCalls = 0;
});

const useCountingList = () => {
  network.use(
    rpcMockHandler({
      tags: {
        list: mockImpl.tags.list.handler(() => {
          listCalls += 1;

          return defaultTags;
        }),
      },
    })
  );
};

const addTagButton = () => page.getByRole("button", { name: "タグを追加" });

const checkRow = (name: string) =>
  page.getByRole("checkbox", { name: new RegExp(name, "u") });

/** チェックボックス本体は visually hidden なので、行のラベル（名前）を押す。 */
const toggleRow = (name: string) => page.getByText(name, { exact: true });

/** タグ追加の中身。一覧を取りに行く器はアプリ側に置く。 */
const renderTagPicker = (props: TagPickerProps) => <TagPicker {...props} />;

/** 選択と下書きタグは親が持つので、テストでは useState で受ける。 */
const Harness = ({
  errors,
  initialTags,
}: {
  errors: MemoDraftErrors;
  initialTags: TagSummary[];
}) => {
  const [selectedIds, setSelectedIds] = useState<TagId[]>(
    initialTags.map((tag) => tag.id)
  );

  const [pendingTags, setPendingTags] = useState<PendingTag[]>([]);

  return (
    <TagSection
      errors={errors}
      initialTags={initialTags}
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
      renderPicker={renderTagPicker}
      selectedIds={selectedIds}
      triggerId="tag-trigger"
    />
  );
};

const renderSection = async (
  errors: MemoDraftErrors = {},
  initialTags: TagSummary[] = []
) =>
  await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <Harness errors={errors} initialTags={initialTags} />
    </QueryClientProvider>
  );

/** タグのチップは `display: contents` のセルの中に居るので、DOM で数える。 */
const chipCount = () => document.querySelectorAll('[role="row"]').length;

/** チップの × も `display: contents` のセルの中に居るので、DOM で引く。 */
const removeButtonOf = (name: string) => {
  const button = document.querySelector<HTMLElement>(
    `[aria-label="${name} を外す"]`
  );

  if (button === null) {
    throw new Error(`${name} を外すボタンがありません`);
  }

  return button;
};

describe("TagSection", () => {
  test("新規メモではチップを出さず、一覧も取りに行かない", async () => {
    useCountingList();
    await renderSection();

    expect(chipCount()).toBe(0);
    expect(listCalls).toBe(0);
  });

  test("既存メモでは付いているタグだけを出し、一覧は取りに行かない", async () => {
    useCountingList();
    await renderSection({}, [memoTag]);

    expect(chipCount()).toBe(1);
    expect(listCalls).toBe(0);
  });

  test("「タグを追加」で開いて初めて一覧を取りに行き、チェックで付けられる", async () => {
    useCountingList();
    await renderSection({}, [memoTag]);

    await userEvent.click(addTagButton());
    await expect.element(checkRow("ソダシ")).toBeVisible();
    expect(listCalls).toBe(1);

    await userEvent.click(toggleRow("ソダシ"));

    expect(chipCount()).toBe(2);
  });

  test("付いているタグの × を押すと外れる", async () => {
    await renderSection({}, [memoTag]);

    await userEvent.click(removeButtonOf("武豊"));

    expect(chipCount()).toBe(0);
  });

  test("モバイル幅では下から出るシートで開く", async () => {
    await page.viewport(390, 844);

    try {
      await renderSection({}, [memoTag]);

      await userEvent.click(addTagButton());

      await expect
        .element(page.getByRole("button", { name: "完了" }))
        .toBeVisible();
      await expect.element(checkRow("ソダシ")).toBeVisible();
    } finally {
      await page.viewport(1280, 720);
    }
  });

  test("見出しと「閉じる」があり、押すと閉じてフォーカスが戻る", async () => {
    await renderSection({}, [memoTag]);

    await userEvent.click(addTagButton());

    await expect
      .element(page.getByRole("heading", { name: "タグを追加" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "閉じる" }).last());

    await expect.element(addTagButton()).toHaveFocus();
  });

  test("「完了」で閉じ、フォーカスは「タグを追加」に戻る", async () => {
    await renderSection({}, [memoTag]);

    await userEvent.click(addTagButton());
    await userEvent.click(page.getByRole("button", { name: "完了" }));

    await expect.element(addTagButton()).toHaveFocus();
  });

  test("Esc で閉じ、フォーカスは「タグを追加」に戻る", async () => {
    await renderSection({}, [memoTag]);

    await userEvent.click(addTagButton());
    await expect.element(checkRow("ソダシ")).toBeVisible();

    await userEvent.keyboard("{Escape}");

    // 閉じたらフォーカスがトリガーに戻る（閉じていないと戻らない）。
    await expect.element(addTagButton()).toHaveFocus();
  });

  test("上限に達したときは理由を出す", async () => {
    await renderSection({ tags: tagLimitMessage });

    await expect.element(page.getByText(tagLimitMessage)).toBeVisible();
  });
});
