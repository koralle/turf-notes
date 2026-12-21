import { QueryClientProvider } from "@tanstack/react-query";
import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { tagId } from "@turf-notes/domain";
import type { TagId } from "@turf-notes/domain";
import { TagSection, addTagId, removeTagId } from "@turf-notes/ui";
import type { TagPickerProps } from "@turf-notes/ui";
import { useState } from "react";
import { network } from "virtual:msw";
import { beforeEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { defaultTags, mockImpl, rpcMockHandler } from "../../../mocks/rpc";
import { createAppQueryClient } from "../../../rpc/query-client";
import { TagPicker } from "./components/tag-picker";

/** 既存メモに付いているタグ（memo.tags 相当）。 */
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

/** タグ追加の中身は、アプリ側の器（tagsQuery）を差し込む。 */
const renderTagPicker = (props: TagPickerProps) => <TagPicker {...props} />;

const Harness = () => {
  const [selectedIds, setSelectedIds] = useState<TagId[]>([memoTag.id]);

  return (
    <TagSection
      errors={{}}
      initialTags={[memoTag]}
      onAdd={(id) => {
        setSelectedIds((prev) => addTagId(prev, id));
      }}
      onApplyTags={(next) => {
        setSelectedIds(next.tagIds);
      }}
      onCreatePending={() => {}}
      onRemove={(id) => {
        setSelectedIds((prev) => removeTagId(prev, id));
      }}
      onRemovePending={() => {}}
      pendingTags={[]}
      renderPicker={renderTagPicker}
      selectedIds={selectedIds}
      triggerId="tag-trigger"
    />
  );
};

/**
 * ここだけが器（tagsQuery の取得）の担当。
 * チップ・エラー・殻の振る舞いはパッケージ側の TagSection のテストが見る。
 */
describe("TagSection（器）", () => {
  test("表示時に一覧を取りに行き、検索・追加の入力欄が出る", async () => {
    useCountingList();

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <Harness />
      </QueryClientProvider>
    );

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));

    await expect
      .element(page.getByRole("searchbox", { name: "タグを検索・追加" }))
      .toBeVisible();
    // 入力欄は取得前に出るので、一覧のチップが出てから数える。
    await expect
      .element(page.getByRole("button", { name: /ソダシ/u }))
      .toBeVisible();
    expect(listCalls).toBe(1);
  });

  test("入力して候補を選ぶと、チップが増える", async () => {
    useCountingList();

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <Harness />
      </QueryClientProvider>
    );

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));
    await userEvent.type(
      page.getByRole("searchbox", { name: "タグを検索・追加" }),
      "ソダシ"
    );
    await userEvent.click(page.getByRole("button", { name: /ソダシ/u }));
    await userEvent.click(page.getByRole("button", { name: "完了" }));

    expect(page.getByRole("row").elements()).toHaveLength(2);
  });
});
