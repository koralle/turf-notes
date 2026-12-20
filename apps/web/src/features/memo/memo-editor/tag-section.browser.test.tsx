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
 * ここだけが器（tagsQuery と、開くまで取りに行かないこと）の担当。
 * チップ・エラー・Dialog/Sheet の振る舞いはパッケージ側の TagSection のテストが見る。
 */
describe("TagSection（器）", () => {
  test("「タグを追加」を開くまで一覧を取りに行かない", async () => {
    useCountingList();

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <Harness />
      </QueryClientProvider>
    );

    expect(listCalls).toBe(0);

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));

    await expect
      .element(page.getByRole("checkbox", { name: /ソダシ/u }))
      .toBeVisible();
    expect(listCalls).toBe(1);
  });

  test("開いた一覧からチェックで付けると、チップが増える", async () => {
    useCountingList();

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <Harness />
      </QueryClientProvider>
    );

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));
    // チェックボックス本体は visually hidden なので、行のラベル（名前）を押す。
    await userEvent.click(page.getByText("ソダシ", { exact: true }));

    expect(page.getByRole("row").elements()).toHaveLength(2);
  });
});
