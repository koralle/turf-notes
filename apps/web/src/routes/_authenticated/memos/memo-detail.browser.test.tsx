import { ORPCError } from "@orpc/client";
import type { QueryClient } from "@tanstack/react-query";
import { createRoute } from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { memoId } from "@turf-notes/domain";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import {
  attachFileRoute,
  renderAuthenticatedRoutes,
} from "../../../mocks/route.test-utils";
import {
  defaultMemoDetail,
  defaultTags,
  mockImpl,
  rpcMockHandler,
} from "../../../mocks/rpc";
import { tagsQuery } from "../../../rpc/queries";
import { createAppQueryClient } from "../../../rpc/query-client";
import { Route as MemoDetailRoute } from "./$memoId";
import { Route as EditRoute } from "./$memoId_/edit";

const validMemoId = defaultMemoDetail.id;
const otherMemoId = memoId("01a175cd-b61e-7992-8d03-54303f56c659");

const openMenuAndChoose = async (item: "編集" | "削除") => {
  await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
  await userEvent.click(
    page.getByRole("menuitem", { name: new RegExp(item, "u") })
  );
};

const renderMemoRoutes = async (
  initialEntries: string[],
  options: {
    initialIndex?: number | undefined;
    queryClient?: QueryClient | undefined;
  } = {}
) =>
  await renderAuthenticatedRoutes(
    (parent) => [
      attachFileRoute(MemoDetailRoute, parent, {
        id: "/memos/$memoId",
        path: "/memos/$memoId",
      }),
      attachFileRoute(EditRoute, parent, {
        id: "/memos/$memoId_/edit",
        path: "/memos/$memoId/edit",
      }),
      createRoute({
        component: () => <div>ホーム</div>,
        getParentRoute: () => parent,
        path: "/",
      }),
    ],
    {
      initialEntries,
      initialIndex: options.initialIndex,
      queryClient: options.queryClient,
    }
  );

describe("メモ詳細", () => {
  afterEach(async () => {
    await page.viewport(1280, 720);
  });

  test("編集メニューから編集画面へ移動できる", async () => {
    const { router } = await renderMemoRoutes([`/memos/${validMemoId}`]);

    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    await openMenuAndChoose("編集");

    await expect
      .element(page.getByRole("form", { name: "メモを編集" }))
      .toBeVisible();
    expect(router.state.location.pathname).toBe(`/memos/${validMemoId}/edit`);
  });

  test("削除を確定するとホームへ移動し、タグを無効化する", async () => {
    const queryClient = createAppQueryClient();

    queryClient.setQueryData(tagsQuery.queryKey, defaultTags);

    const { router } = await renderMemoRoutes([`/memos/${validMemoId}`], {
      queryClient,
    });

    await openMenuAndChoose("削除");
    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
    await expect
      .poll(
        () =>
          queryClient.getQueryCache().find({ queryKey: tagsQuery.queryKey })
            ?.state.isInvalidated
      )
      .toBe(true);
  });

  test("削除がサーバーで失敗したら、ダイアログに理由を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          delete: mockImpl.memos.delete.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    const { router } = await renderMemoRoutes([`/memos/${validMemoId}`]);

    await openMenuAndChoose("削除");
    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect
      .element(page.getByText("削除に失敗しました。もう一度お試しください。"))
      .toBeVisible();
    expect(router.state.location.pathname).toBe(`/memos/${validMemoId}`);
  });

  test("レース・参照・被参照が無いメモでも詳細を出し、被参照は並べる", async () => {
    const custom: MemoDetail = {
      ...defaultMemoDetail,
      backlinks: [{ heading: "参照元のメモ", id: otherMemoId }],
      body: "本文",
      excerpt: "本文",
      heading: "見出し",
      id: otherMemoId,
      linkCount: 0,
      links: [],
      race: null,
      tags: [],
      title: "見出し",
    };

    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => custom),
        },
      })
    );

    await renderMemoRoutes([`/memos/${otherMemoId}`]);

    await expect
      .element(page.getByRole("heading", { name: "見出し" }))
      .toBeVisible();
    await expect
      .element(page.getByText("このメモを参照しているメモ"))
      .toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "参照元のメモ" }))
      .toBeVisible();
  });

  test("モバイルの戻るは、履歴が無ければホームへ移動する", async () => {
    await page.viewport(390, 844);

    const { router } = await renderMemoRoutes([`/memos/${validMemoId}`]);

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("モバイルの戻るは、履歴があれば前の画面へ戻る", async () => {
    await page.viewport(390, 844);

    const { router } = await renderMemoRoutes(["/", `/memos/${validMemoId}`], {
      initialIndex: 1,
    });

    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("存在しないメモは「見つかりません」を出す", async () => {
    await renderMemoRoutes([`/memos/${otherMemoId}`]);

    await expect
      .element(page.getByText(/メモが見つかりません。/u))
      .toBeVisible();
  });
});

describe("メモ編集ルート", () => {
  test("uuid でない id は問い合わせず「見つかりません」を出す", async () => {
    await renderMemoRoutes(["/memos/not-a-uuid/edit"]);

    await expect
      .element(page.getByText(/メモが見つかりません。/u))
      .toBeVisible();
  });

  test("取得が未認証・不存在以外で失敗したら読み込み失敗を出し、再試行できる", async () => {
    let calls = 0;

    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => {
            calls += 1;

            if (calls === 1) {
              throw new ORPCError("INTERNAL_SERVER_ERROR");
            }

            return defaultMemoDetail;
          }),
        },
      })
    );

    await renderMemoRoutes([`/memos/${validMemoId}/edit`]);

    await expect
      .element(page.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
    await userEvent.click(
      page.getByRole("button", { name: "もう一度読み込む" })
    );

    await expect
      .element(page.getByRole("form", { name: "メモを編集" }))
      .toBeVisible();
  });
});
