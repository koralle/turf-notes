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

describe("HomePage の検索", () => {
  test("URL の検索語を入力欄へ反映し、クリアすると空検索へ戻す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) =>
            input.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: defaultMemos, nextCursor: "page-2" }
          ),
        },
      })
    );

    const router = await renderApp("/");

    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();

    await router.navigate({ search: { q: "展開" }, to: "/" });

    await expect.element(page.getByLabelText("メモを検索")).toHaveValue("展開");
    await expect
      .element(page.getByText(/「展開」の結果 2件以上を表示中/u))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "検索をクリア" }));

    await expect.element(page.getByLabelText("メモを検索")).toHaveValue("");
  });

  test("URL から検索語が消えたら入力欄も空にする", async () => {
    const router = await renderApp("/");

    await userEvent.type(page.getByLabelText("メモを検索"), "ソダシ");
    await expect.poll(() => router.state.status).toBe("idle");
    await expect
      .poll(() => router.state.resolvedLocation?.searchStr)
      .toContain("q=");

    await router.navigate({ replace: true, search: {}, to: "/" });

    await expect.element(page.getByLabelText("メモを検索")).toHaveValue("");
  });

  test("検索結果が最後まであれば件数を表示する", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) =>
            input.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: defaultMemos, nextCursor: null }
          ),
        },
      })
    );

    await renderApp("/");

    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();

    await userEvent.type(page.getByLabelText("メモを検索"), "ソダシ");

    await expect
      .element(page.getByText(/「ソダシ」の結果 2件$/u))
      .toBeVisible();
    await expect
      .element(page.getByText("「ソダシ」の検索結果 2件"))
      .toBeInTheDocument();
  });
});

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

  test("検索して一致するメモが無いときは見つかりませんでしたと出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) =>
            input.q === undefined || input.q === ""
              ? { items: defaultMemos, nextCursor: null }
              : { items: [], nextCursor: null }
          ),
        },
      })
    );

    await renderApp("/");

    await userEvent.type(page.getByLabelText("メモを検索"), "ドウデュース");

    await expect
      .element(page.getByText("見つかりませんでした。"))
      .toBeVisible();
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
