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
      .toHaveAttribute("title", "メモ一覧に戻る");
    await expect
      .element(page.getByRole("link", { name: "メモ一覧に戻る" }))
      .toHaveAttribute("href", "/");
    expect(page.getByRole("status").element().textContent).toBe(
      "「ソダシ」の検索結果は1件です。"
    );
  });

  test("検索結果から開いたメモの戻るは、検索語を保って検索結果へ戻る", async () => {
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

    await page.viewport(390, 844);
    const router = await renderApp("/search?q=ソダシ");

    await userEvent.click(
      page.getByRole("link", { name: /ソダシは道中で力みが出た/u })
    );
    await expect
      .element(page.getByRole("heading", { name: sodashiMemo.heading }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/search");
    expect(router.state.location.search).toMatchObject({ q: "ソダシ" });
    await expect
      .element(page.getByRole("heading", { name: "「ソダシ」の検索結果" }))
      .toBeVisible();
  });

  test("検索結果ページで検索語を書き換えて再検索できる", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) => {
            if (listInput.q === "秋華賞") {
              return { items: [page2Memo], nextCursor: null };
            }

            return { items: [sodashiMemo], nextCursor: null };
          }),
        },
      })
    );

    const router = await renderApp("/search?q=ソダシ");
    const field = page.getByLabelText("メモを検索");

    await expect.element(field).toBeVisible();
    await userEvent.clear(field);
    await userEvent.type(field, "秋華賞");
    await userEvent.keyboard("{Enter}");

    await expect
      .element(page.getByRole("heading", { name: "「秋華賞」の検索結果" }))
      .toBeVisible();
    await expect.element(page.getByText(page2Memo.heading)).toBeVisible();
    expect(router.state.location.search).toMatchObject({ q: "秋華賞" });
  });

  test("検索語を空にして送信するとホームへ戻る", async () => {
    const router = await renderApp("/search?q=ソダシ");
    const field = page.getByLabelText("メモを検索");

    await userEvent.clear(field);
    await userEvent.click(page.getByRole("button", { name: "検索を実行" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("同じ検索語のまま送信しても結果ページに留まる", async () => {
    const router = await renderApp("/search?q=ソダシ");

    await userEvent.click(page.getByRole("button", { name: "検索を実行" }));

    await expect
      .element(page.getByRole("heading", { name: "「ソダシ」の検索結果" }))
      .toBeVisible();
    expect(router.state.location.pathname).toBe("/search");
    expect(router.state.location.search).toMatchObject({ q: "ソダシ" });
  });

  test("検索ボタンで検索語を書き換えて再検索できる", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === "秋華賞"
              ? { items: [page2Memo], nextCursor: null }
              : { items: [sodashiMemo], nextCursor: null }
          ),
        },
      })
    );

    const router = await renderApp("/search?q=ソダシ");
    const field = page.getByLabelText("メモを検索");

    await userEvent.clear(field);
    await userEvent.type(field, "秋華賞");
    await userEvent.click(page.getByRole("button", { name: "検索を実行" }));

    await expect
      .element(page.getByRole("heading", { name: "「秋華賞」の検索結果" }))
      .toBeVisible();
    await expect.element(page.getByText(page2Memo.heading)).toBeVisible();
    expect(router.state.location.search).toMatchObject({ q: "秋華賞" });
  });

  test("Safari の IME 確定 Enter（keyCode=229）では再検索しない", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === "秋華賞"
              ? { items: [page2Memo], nextCursor: null }
              : { items: [sodashiMemo], nextCursor: null }
          ),
        },
      })
    );

    const router = await renderApp("/search?q=ソダシ");
    const field = page.getByLabelText("メモを検索");

    await userEvent.clear(field);
    await userEvent.type(field, "秋華賞");

    const element = field.element();

    for (const key of ["Enter", "Escape"]) {
      const event = new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key,
      });

      Object.defineProperty(event, "keyCode", { value: 229 });
      element.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    }

    await expect
      .element(page.getByRole("heading", { name: "「ソダシ」の検索結果" }))
      .toBeVisible();
    expect(router.state.location.search).toMatchObject({ q: "ソダシ" });
  });

  test("モバイルのヘッダーから検索モーダルを開ける", async () => {
    await page.viewport(390, 844);
    await renderApp("/search?q=ソダシ");

    await userEvent.click(page.getByRole("button", { name: "検索" }));

    await expect
      .element(page.getByRole("dialog", { name: "検索" }))
      .toBeVisible();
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
    expect(page.getByRole("status").element().textContent).toBe(
      "「ドウデュース」の検索結果は0件です。"
    );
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
