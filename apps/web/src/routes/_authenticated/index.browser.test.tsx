import { ORPCError } from "@orpc/client";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../mocks/route.test-utils";
import {
  defaultMemos,
  mockImpl,
  page2Memo,
  rpcMockHandler,
} from "../../mocks/rpc";
import "./index";

describe("HomePage のタイムライン", () => {
  test("メモが無いときは新規作成の導線を出す", async () => {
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

    await renderApp("/");

    await expect.element(page.getByText(/まだメモがありません/u)).toBeVisible();
    const main = page.getByRole("main");

    await expect
      .element(main.getByRole("link", { name: "新規メモ" }))
      .toHaveAttribute("href", "/memos/new");
  });

  test("一覧取得が失敗したら読み込み失敗を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await renderApp("/");

    await expect
      .element(page.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
  });

  test("もっと見るで次のページを読む", async () => {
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

    await renderApp("/");

    await userEvent.click(page.getByRole("button", { name: "もっと見る" }));

    await expect.element(page.getByText(page2Memo.heading)).toBeVisible();
  });
});

describe("認証付きルート", () => {
  test("セッション確認が未認証以外で失敗したら、サインインへ飛ばさずエラー画面を出す", async () => {
    network.use(
      rpcMockHandler({
        me: mockImpl.me.handler(() => {
          throw new ORPCError("INTERNAL_SERVER_ERROR");
        }),
      })
    );

    const router = await renderApp("/");

    await expect
      .element(page.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
    expect(router.state.location.pathname).toBe("/");
    await expect
      .element(page.getByRole("heading", { name: "サインイン" }))
      .not.toBeInTheDocument();
  });
});
