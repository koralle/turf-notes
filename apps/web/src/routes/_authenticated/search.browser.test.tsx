import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../mocks/route.test-utils";
import {
  defaultMemos,
  mockImpl,
  page2Memo,
  rpcMockHandler,
  sodashiMemo,
} from "../../mocks/rpc";
import "./search";

afterEach(async () => {
  await page.viewport(1280, 720);
});

describe("検索結果ページ", () => {
  test("検索語の結果とメモ一覧への戻り道を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === "ソダシ"
              ? { items: [sodashiMemo], nextCursor: null }
              : { items: defaultMemos, nextCursor: null }
          ),
        },
      })
    );

    await renderApp("/search?q=ソダシ");

    await expect
      .element(page.getByRole("heading", { name: "「ソダシ」の検索結果" }))
      .toBeVisible();
    await expect.element(page.getByText(sodashiMemo.heading)).toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "メモ一覧に戻る" }))
      .toHaveAttribute("href", "/");
  });

  test("もっと見るで次のページを読む", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.cursor === "page-2"
              ? { items: [page2Memo], nextCursor: null }
              : { items: [sodashiMemo], nextCursor: "page-2" }
          ),
        },
      })
    );

    await renderApp("/search?q=ソダシ");
    await userEvent.click(page.getByRole("button", { name: "もっと見る" }));

    await expect.element(page.getByText(page2Memo.heading)).toBeVisible();
  });

  test("一致するメモが無ければ検索語入りの空表示を出す", async () => {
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

    await renderApp("/search?q=ドウデュース");

    await expect
      .element(
        page.getByText("「ドウデュース」に一致するメモはありませんでした。")
      )
      .toBeVisible();
  });

  test("検索語が無ければホームへ戻す", async () => {
    const router = await renderApp("/search");

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("モバイルの戻るからホームへ移動する", async () => {
    await page.viewport(390, 844);
    const router = await renderApp("/search?q=ソダシ");

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });
});
