import { ORPCError } from "@orpc/client";
import { memoId } from "@turf-notes/domain";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../mocks/route.test-utils";
import {
  defaultMemos,
  mockImpl,
  rpcMockHandler,
  sodashiMemo,
} from "../../mocks/rpc";
import "./index";

const dialog = () => page.getByRole("dialog", { name: "検索" });
const input = () => page.getByLabelText("メモを検索");
const trigger = () => page.getByRole("button", { name: "検索" });

const resultOf = (heading: RegExp) =>
  page.getByRole("option", { name: heading });

/** TanStack Hotkeys の Mod は macOS では Meta、それ以外は Control。 */
const isMac = /mac/iu.test(navigator.platform || navigator.userAgent);

const pressModK = async () => {
  const modifier = isMac ? "Meta" : "Control";

  await userEvent.keyboard(`{${modifier}>}k{/${modifier}}`);
};

const makeManyMemos = () =>
  Array.from({ length: 20 }, (_, i) => ({
    ...sodashiMemo,
    excerpt: `抜粋 ${i}`,
    heading: `候補 ${i}`,
    id: memoId(`01a175cd-b61e-7992-8d03-54303f56${String(i).padStart(4, "0")}`),
  }));

afterEach(async () => {
  await page.viewport(1280, 720);
});

describe("検索モーダル", () => {
  test("サイドバーの検索を押して開き、入力した候補から詳細へ遷移する", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            if (listInput.q === "ソダシ") {
              return { items: [sodashiMemo], nextCursor: null };
            }

            return { items: [], nextCursor: null };
          }),
        },
      })
    );

    const router = await renderApp("/");

    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();

    await userEvent.click(trigger());

    await expect.element(dialog()).toBeVisible();
    await expect.element(input()).toHaveValue("");
    await expect.element(input()).toHaveFocus();
    await expect
      .element(page.getByText("タイトル・本文・タグからメモを検索できます。"))
      .toBeVisible();
    await expect
      .element(dialog().getByRole("link", { name: "新規メモ" }))
      .toBeVisible();

    await userEvent.type(input(), "ソダシ");

    const candidate = resultOf(/ソダシは道中で力みが出た/u);

    await expect.element(candidate).toBeVisible();
    await userEvent.click(candidate);

    await expect
      .element(page.getByRole("heading", { name: sodashiMemo.heading }))
      .toBeVisible();
    expect(router.state.location.pathname).toBe(`/memos/${sodashiMemo.id}`);
    await expect.element(dialog()).not.toBeInTheDocument();
  });

  test("Mod+K で開き、Esc で閉じる", async () => {
    await renderApp("/");
    await expect.element(trigger()).toBeVisible();

    await pressModK();

    await expect.element(dialog()).toBeVisible();
    await expect.element(input()).toHaveFocus();

    await userEvent.type(input(), "ソダシ");
    await expect.element(input()).toHaveValue("ソダシ");

    await userEvent.keyboard("{Escape}");

    await expect.element(dialog()).not.toBeInTheDocument();
  });

  test("開き直すと検索語は空に戻る", async () => {
    await renderApp("/");
    await expect.element(trigger()).toBeVisible();
    await pressModK();

    await expect.element(input()).toBeVisible();
    await userEvent.type(input(), "ソダシ");
    await userEvent.keyboard("{Escape}");

    await expect.element(dialog()).not.toBeInTheDocument();

    await pressModK();

    await expect.element(input()).toHaveValue("");
  });

  test("上下キーで候補を移動する", async () => {
    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    const first = resultOf(/ソダシは道中で力みが出た/u);
    const second = resultOf(/三連複の1点あたりの金額が多すぎる/u);

    await expect.element(first).toBeVisible();
    expect(first.element().dataset["active"]).toBe("true");

    await userEvent.keyboard("{ArrowDown}");
    expect(second.element().dataset["active"]).toBe("true");
  });

  test("クリアで入力を空にし、入力欄へフォーカスを戻す", async () => {
    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await userEvent.click(page.getByRole("button", { name: "検索をクリア" }));

    await expect.element(input()).toHaveValue("");
    await expect.element(input()).toHaveFocus();
    await expect
      .element(page.getByText("タイトル・本文・タグからメモを検索できます。"))
      .toBeVisible();
  });

  test("候補が無いときは見つかりませんでしたと出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: [], nextCursor: null }
          ),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ドウデュース");

    await expect
      .element(
        page.getByText("「ドウデュース」に一致するメモはありませんでした。")
      )
      .toBeVisible();
    await expect
      .element(
        page.getByText("検索語を変えるか、別のキーワードで試してください。")
      )
      .toBeVisible();
    await expect
      .element(dialog().getByRole("link", { name: "すべてのメモを見る" }))
      .toBeVisible();
  });

  test("取得に失敗したら失敗の文言を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect.element(page.getByText("検索に失敗しました。")).toBeVisible();
    await expect
      .element(page.getByText("通信状況を確認して、もう一度お試しください。"))
      .toBeVisible();
  });

  test("取得中は検索中と出す", async () => {
    const gate = Promise.withResolvers<undefined>();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(async ({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            await gate.promise;

            return { items: defaultMemos, nextCursor: null };
          }),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect.element(page.getByText("検索中…")).toBeVisible();

    gate.resolve(undefined);

    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();
  });

  test("候補が多いときも幕は動かず、候補側だけがスクロールする", async () => {
    const many = makeManyMemos();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: many, nextCursor: null }
          ),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "候補");
    await expect.element(resultOf(/候補 0/u)).toBeVisible();

    const dialogElement = dialog().element();
    const overlay = dialogElement.parentElement?.parentElement;

    const results =
      dialogElement.querySelector('[role="listbox"]')?.parentElement;

    if (
      overlay === null ||
      overlay === undefined ||
      results === null ||
      results === undefined
    ) {
      throw new Error("モーダルの構造が見つからない");
    }

    const topBefore = dialogElement.getBoundingClientRect().top;

    await userEvent.wheel(overlay, { delta: { y: 300 } });

    expect([
      overlay.scrollTop,
      dialogElement.getBoundingClientRect().top,
    ]).toStrictEqual([0, topBefore]);

    await userEvent.wheel(resultOf(/候補 0/u), { delta: { y: 300 } });

    expect(results.scrollTop).toBeGreaterThan(0);
    expect(dialogElement.getBoundingClientRect().top).toBe(topBefore);
  });

  test("仮想スクロールで見える候補だけを描画し、末尾までキーボードで移動できる", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: makeManyMemos(), nextCursor: null }
          ),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "候補");
    await expect.element(resultOf(/候補 0/u)).toBeVisible();

    const dialogElement = dialog().element();
    const listElement = dialogElement.querySelector('[role="listbox"]');
    const scrollElement = listElement?.parentElement;
    const results = scrollElement?.parentElement;

    if (
      listElement === null ||
      scrollElement === null ||
      scrollElement === undefined ||
      results === null ||
      results === undefined
    ) {
      throw new Error("候補一覧が見つからない");
    }

    const firstRow = listElement.querySelector('[role="option"]');

    if (firstRow === null) {
      throw new Error("候補の行が見つからない");
    }

    expect(listElement.querySelectorAll('[role="option"]').length).toBeLessThan(
      20
    );
    await expect
      .poll(() => {
        const scrollRect = scrollElement.getBoundingClientRect();
        const resultsRect = results.getBoundingClientRect();
        const rowRect = firstRow.getBoundingClientRect();

        return [
          Math.round(scrollRect.top - resultsRect.top),
          Math.round(resultsRect.bottom - scrollRect.bottom),
          Math.round(rowRect.left - resultsRect.left),
          Math.round(resultsRect.right - rowRect.right),
          Math.round(scrollRect.width - resultsRect.width),
        ];
      })
      .toStrictEqual([16, 16, 16, 16, 0]);

    await userEvent.keyboard("{ArrowDown}".repeat(19));

    const last = resultOf(/候補 19/u);

    await expect.element(last).toBeVisible();
    expect(last.element().dataset["active"]).toBe("true");
  });

  test("すべての結果を見るで検索結果ページへ移動する", async () => {
    const router = await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();
    await userEvent.click(
      page.getByRole("link", { name: "すべての結果を見る" })
    );

    await expect
      .element(page.getByRole("heading", { name: "「ソダシ」の検索結果" }))
      .toBeVisible();
    expect(router.state.location.pathname).toBe("/search");
    expect(router.state.location.search).toMatchObject({ q: "ソダシ" });
  });

  test("取得中に検索語を変えると古い候補を隠して検索中を出す", async () => {
    const gate = Promise.withResolvers<undefined>();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(async ({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            if (listInput.q === "ソダシ") {
              return { items: [sodashiMemo], nextCursor: null };
            }

            await gate.promise;

            return { items: defaultMemos, nextCursor: null };
          }),
        },
      })
    );

    const router = await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");
    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();

    await userEvent.clear(input());
    await userEvent.type(input(), "三連複");

    await expect.element(page.getByText("検索中…")).toBeVisible();

    await userEvent.keyboard("{Enter}");

    expect(router.state.location.pathname).toBe("/");

    gate.resolve(undefined);

    await expect
      .element(resultOf(/三連複の1点あたりの金額が多すぎる/u))
      .toBeVisible();
  });

  test("失敗後に再試行すると候補を取得し直す", async () => {
    let attempts = 0;

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            attempts += 1;

            if (attempts === 1) {
              throw new ORPCError("INTERNAL_SERVER_ERROR");
            }

            return { items: [sodashiMemo], nextCursor: null };
          }),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect
      .element(page.getByRole("button", { name: "再試行" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "再試行" }));

    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();
  });

  test("idle の新規メモから新規メモ画面へ移動し、モーダルを閉じる", async () => {
    const router = await renderApp("/");
    await userEvent.click(trigger());

    const link = dialog().getByRole("link", { name: "新規メモ" });

    await expect.element(link).toBeVisible();
    await userEvent.click(link);

    await expect.element(dialog()).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/memos/new");
  });

  test("空状態のすべてのメモを見るで一覧へ移動し、モーダルを閉じる", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: [], nextCursor: null }
          ),
        },
      })
    );

    const router = await renderApp("/memos/new");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ドウデュース");

    const link = dialog().getByRole("link", { name: "すべてのメモを見る" });

    await expect.element(link).toBeVisible();
    await userEvent.click(link);

    await expect.element(dialog()).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");
  });

  test("検索中をやめると入力を空にして idle に戻し、フォーカスを入力欄へ戻す", async () => {
    const gate = Promise.withResolvers<undefined>();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(async ({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            await gate.promise;

            return { items: [sodashiMemo], nextCursor: null };
          }),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect.element(page.getByText("検索中…")).toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "検索をやめる" }));

    await expect.element(input()).toHaveValue("");
    await expect.element(input()).toHaveFocus();
    await expect
      .element(page.getByText("タイトル・本文・タグからメモを検索できます。"))
      .toBeVisible();

    gate.resolve(undefined);
  });

  test("モバイルではタブバーの検索から開く", async () => {
    await page.viewport(390, 844);
    await renderApp("/");

    await userEvent.click(trigger());

    await expect.element(dialog()).toBeVisible();
  });

  test("モバイルのサブ画面ではヘッダーの検索から開く", async () => {
    await page.viewport(390, 844);
    await renderApp("/memos/new");

    await userEvent.click(trigger());

    await expect.element(dialog()).toBeVisible();
  });
});
