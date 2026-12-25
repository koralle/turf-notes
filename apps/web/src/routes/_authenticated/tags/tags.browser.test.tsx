import type { QueryClient } from "@tanstack/react-query";
import { createRoute } from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { memoId, raceOf, tagId } from "@turf-notes/domain";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import {
  attachFileRoute,
  renderAuthenticatedRoutes,
} from "../../../mocks/route.test-utils";
import {
  defaultMemos,
  defaultTags,
  mockImpl,
  rpcMockHandler,
} from "../../../mocks/rpc";
import { tagsQuery } from "../../../rpc/queries";
import { createAppQueryClient } from "../../../rpc/query-client";
import { Route as TagDetailRoute } from "./$tagId";
import { Route as TagsIndexRoute } from "./index";

const page2Memo: MemoSummary = {
  createdAt: Date.parse("2026-10-18T15:40:00+09:00"),
  excerpt: "良馬場の高速決着で先行馬が残った。",
  heading: "秋華賞は前残りだった",
  id: memoId("01a175cd-b700-7000-8000-000000000003"),
  linkCount: 0,
  race: raceOf({
    date: "2026-10-18",
    name: "秋華賞",
    number: 11,
    venue: "京都",
  }),
  tags: [{ id: tagId(3), kind: "theme", name: "展開" }],
  title: "秋華賞は前残りだった",
};

const renderTags = async (
  initialEntries: string[] = ["/tags"],
  options: { queryClient?: QueryClient } = {}
) => {
  const queryClient = options.queryClient ?? createAppQueryClient();

  queryClient.setQueryData(tagsQuery.queryKey, defaultTags);

  return await renderAuthenticatedRoutes(
    (parent) => [
      attachFileRoute(TagsIndexRoute, parent, {
        id: "/tags/",
        path: "/tags/",
      }),
      attachFileRoute(TagDetailRoute, parent, {
        id: "/tags/$tagId",
        path: "/tags/$tagId",
      }),
      createRoute({
        component: () => <div>ホーム</div>,
        getParentRoute: () => parent,
        path: "/",
      }),
    ],
    { initialEntries, queryClient }
  );
};

describe("タグ一覧", () => {
  test("編集・削除のダイアログを開いて閉じられる", async () => {
    await renderTags();

    await userEvent.click(
      page.getByRole("button", { name: "ソダシのその他の操作" })
    );
    await userEvent.click(page.getByRole("menuitem", { name: /編集/u }));
    await expect
      .element(page.getByRole("heading", { name: "タグを編集" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));
    await expect
      .element(page.getByRole("heading", { name: "タグを編集" }))
      .not.toBeInTheDocument();

    await userEvent.click(
      page.getByRole("button", { name: "展開のその他の操作" })
    );
    await userEvent.click(page.getByRole("menuitem", { name: /削除/u }));
    await expect
      .element(page.getByRole("heading", { name: "「展開」を削除しますか？" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));
    await expect
      .element(page.getByRole("heading", { name: "「展開」を削除しますか？" }))
      .not.toBeInTheDocument();
  });
});

describe("タグ詳細", () => {
  afterEach(async () => {
    await page.viewport(1280, 720);
  });

  test("続きがあるときは「もっと見る」で次のページを読む", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) =>
            input.cursor === "page-2"
              ? { items: [page2Memo], nextCursor: null }
              : { items: defaultMemos, nextCursor: "page-2" }
          ),
        },
      })
    );

    await renderTags(["/tags/3"]);

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "もっと見る" }));

    await expect.element(page.getByText(page2Memo.heading)).toBeVisible();
  });

  test("モバイルのメニューから編集・削除のダイアログを開ける", async () => {
    await page.viewport(390, 844);
    await renderTags(["/tags/3"]);

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
    await userEvent.click(page.getByRole("menuitem", { name: /編集/u }));
    await expect
      .element(page.getByRole("heading", { name: "タグを編集" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));

    await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
    await userEvent.click(page.getByRole("menuitem", { name: /削除/u }));
    await expect
      .element(page.getByRole("heading", { name: "「展開」を削除しますか？" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));
  });

  test("削除するとタグ一覧へ移動する", async () => {
    const { router } = await renderTags(["/tags/3"]);

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
    await userEvent.click(page.getByRole("menuitem", { name: /削除/u }));
    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags");
  });

  test("モバイルの戻るでタグ一覧へ移動する", async () => {
    await page.viewport(390, 844);
    const { router } = await renderTags(["/tags/3"]);

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags");
  });

  test("数字でないタグ ID ではモバイルの戻るが一覧へ戻る", async () => {
    await page.viewport(390, 844);
    const { router } = await renderTags(["/tags/not-a-number"]);

    await expect
      .element(page.getByText(/タグが見つかりません。/u))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags");
  });

  test("タグはあるがメモが無いときは空の一覧を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(() => ({
            items: [],
            nextCursor: null,
          })),
        },
      })
    );

    await renderTags(["/tags/2"]);

    await expect
      .element(page.getByText("このタグのメモはまだありません。"))
      .toBeVisible();
  });

  test("タグが存在しないときは「見つかりません」を出す", async () => {
    await renderTags(["/tags/999"]);

    await expect
      .element(page.getByText(/タグが見つかりません。/u))
      .toBeVisible();
  });
});
