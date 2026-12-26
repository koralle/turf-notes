import { QueryClientProvider } from "@tanstack/react-query";
import type { MemoListOutput } from "@turf-notes/api-contract/schemas";
import { describe, expect, test } from "vite-plus/test";
import { page } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { sodashiMemo } from "../../mocks/rpc";
import { memoSearchListQuery } from "../../rpc/queries";
import { createAppQueryClient } from "../../rpc/query-client";
import { searchStatusText, useSearchState } from "./use-search-state";

const Probe = ({ search }: { search: string }) => {
  const state = useSearchState(search);

  return (
    <output>{`state: ${state.status} count: ${state.count} more: ${String(state.hasMore)}`}</output>
  );
};

const renderProbe = async (
  queryClient: ReturnType<typeof createAppQueryClient>,
  search: string
) =>
  await render(
    <QueryClientProvider client={queryClient}>
      <Probe search={search} />
    </QueryClientProvider>
  );

const seedItems = (
  queryClient: ReturnType<typeof createAppQueryClient>,
  search: string,
  items: (typeof sodashiMemo)[],
  nextCursor: string | null = null
) => {
  queryClient.setQueryData(memoSearchListQuery(search).queryKey, {
    pageParams: [undefined],
    pages: [{ items, nextCursor }],
  });
};

describe("searchStatusText", () => {
  test("状態に応じた件数の告知文言を返す", () => {
    expect(
      searchStatusText({ count: 0, hasMore: false, status: "empty" }, "ソダシ")
    ).toBe("「ソダシ」の検索結果は0件です。");
    expect(
      searchStatusText({ count: 2, hasMore: false, status: "ready" }, "ソダシ")
    ).toBe("「ソダシ」の検索結果は2件です。");
    expect(
      searchStatusText({ count: 20, hasMore: true, status: "more" }, "ソダシ")
    ).toBe("「ソダシ」の検索結果は20件以上です。");
    expect(
      searchStatusText(
        { count: 0, hasMore: false, status: "pending" },
        "ソダシ"
      )
    ).toBe("");
  });
});

describe("useSearchState", () => {
  test("検索語が空なら idle", async () => {
    await renderProbe(createAppQueryClient(), "");

    await expect
      .element(page.getByText("state: idle count: 0 more: false"))
      .toBeVisible();
  });

  test("取得前の検索語は pending", async () => {
    await renderProbe(createAppQueryClient(), "ソダシ");

    await expect
      .element(page.getByText("state: pending count: 0 more: false"))
      .toBeVisible();
  });

  test("取得中の検索語は pending", async () => {
    const queryClient = createAppQueryClient();
    const never = Promise.withResolvers<MemoListOutput>();

    void queryClient.infiniteQuery({
      ...memoSearchListQuery("読込中"),
      queryFn: async () => await never.promise,
    });

    await renderProbe(queryClient, "読込中");

    await expect
      .element(page.getByText("state: pending count: 0 more: false"))
      .toBeVisible();
  });

  test("候補がある取得済みの結果は ready と件数", async () => {
    const queryClient = createAppQueryClient();

    seedItems(queryClient, "ソダシ", [sodashiMemo]);

    await renderProbe(queryClient, "ソダシ");

    await expect
      .element(page.getByText("state: ready count: 1 more: false"))
      .toBeVisible();
  });

  test("続きがある取得済みの結果は more と件数", async () => {
    const queryClient = createAppQueryClient();

    seedItems(queryClient, "ソダシ", [sodashiMemo], "next");

    await renderProbe(queryClient, "ソダシ");

    await expect
      .element(page.getByText("state: more count: 1 more: true"))
      .toBeVisible();
  });

  test("候補が 0 件の取得済みの結果は empty", async () => {
    const queryClient = createAppQueryClient();

    seedItems(queryClient, "該当なし", []);

    await renderProbe(queryClient, "該当なし");

    await expect
      .element(page.getByText("state: empty count: 0 more: false"))
      .toBeVisible();
  });

  test("取得済みの pages が空なら empty", async () => {
    const queryClient = createAppQueryClient();

    queryClient.setQueryData(memoSearchListQuery("空").queryKey, {
      pageParams: [],
      pages: [],
    });

    await renderProbe(queryClient, "空");

    await expect
      .element(page.getByText("state: empty count: 0 more: false"))
      .toBeVisible();
  });

  test("失敗した取得は error", async () => {
    const queryClient = createAppQueryClient();

    await expect(
      queryClient.infiniteQuery({
        ...memoSearchListQuery("失敗"),
        queryFn: () => {
          throw new Error("失敗");
        },
        retry: false,
      })
    ).rejects.toThrow("失敗");

    await renderProbe(queryClient, "失敗");

    await expect
      .element(page.getByText("state: error count: 0 more: false"))
      .toBeVisible();
  });

  test("キャッシュが更新されると追従する", async () => {
    const queryClient = createAppQueryClient();

    await renderProbe(queryClient, "ソダシ");
    await expect
      .element(page.getByText("state: pending count: 0 more: false"))
      .toBeVisible();

    seedItems(queryClient, "ソダシ", [sodashiMemo]);

    await expect
      .element(page.getByText("state: ready count: 1 more: false"))
      .toBeVisible();
  });
});
