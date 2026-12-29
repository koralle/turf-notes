import { ORPCError } from "@orpc/client";
import { memoId } from "@turf-notes/domain";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../../../mocks/route.test-utils";
import {
  defaultMemoDetail,
  defaultMemos,
  defaultTags,
  mockImpl,
  page2Memo,
  rpcMockHandler,
} from "../../../../mocks/rpc";
import "./";
import ".";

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

    await renderApp("/tags/3");

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "もっと見る" }));

    await expect.element(page.getByText(page2Memo.heading)).toBeVisible();
  });

  test("モバイルのメニューから編集・削除のダイアログを開ける", async () => {
    await page.viewport(390, 844);
    await renderApp("/tags/3");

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
    await expect
      .element(page.getByRole("button", { name: /キャンセル/u }))
      .toHaveFocus();
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));
  });

  test("編集で名前を変えると見出しも変わる", async () => {
    let current = [...defaultTags];

    network.use(
      rpcMockHandler({
        tags: {
          list: mockImpl.tags.list.handler(() => current),
          update: mockImpl.tags.update.handler(({ input }) => {
            current = current.map((tag) =>
              tag.id === input.id
                ? { ...tag, kind: input.kind, name: input.name }
                : tag
            );

            return { id: input.id, kind: input.kind, name: input.name };
          }),
        },
      })
    );

    await renderApp("/tags/3");

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
    await userEvent.click(page.getByRole("menuitem", { name: /編集/u }));

    const nameField = page.getByLabelText("名前");

    await expect.element(nameField).toHaveValue("展開");
    await userEvent.clear(nameField);
    await userEvent.type(nameField, "レース展開");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(page.getByRole("heading", { name: "レース展開" }))
      .toBeVisible();
  });

  test("取得が失敗したら読み込み失敗を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await renderApp("/tags/3");

    await expect
      .element(page.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
  });

  test("デスクトップのメニューから編集ダイアログを開ける", async () => {
    await renderApp("/tags/3");

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
    await userEvent.click(page.getByRole("menuitem", { name: /編集/u }));
    await expect
      .element(page.getByRole("heading", { name: "タグを編集" }))
      .toBeVisible();
  });

  test("削除するとタグ一覧へ移動する", async () => {
    const router = await renderApp("/tags/3");

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
    await userEvent.click(page.getByRole("menuitem", { name: /削除/u }));
    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags");
  });

  test("メモ詳細から戻ると、タグ一覧のスクロール位置が戻る", async () => {
    const [firstMemo] = defaultMemos;

    if (firstMemo === undefined) {
      throw new Error("既定のメモがありません");
    }

    const longList = Array.from({ length: 40 }, (_, index) => ({
      ...firstMemo,
      heading: `スクロール検証メモ ${index}`,
      id: memoId(
        `01a175cd-b61e-7992-8d03-54303f56${String(index).padStart(4, "0")}`
      ),
      title: `スクロール検証メモ ${index}`,
    }));

    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(({ input }) => ({
            ...defaultMemoDetail,
            body: "本文",
            excerpt: "本文",
            heading: "詳細",
            id: input.id,
            links: [],
            title: "詳細",
          })),
          list: mockImpl.memos.list.handler(() => ({
            items: longList,
            nextCursor: null,
          })),
        },
      })
    );

    await page.viewport(390, 844);
    const router = await renderApp("/tags/3");

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();
    const main = document.querySelector<HTMLElement>("#main-content");

    if (main === null) {
      throw new Error("main がありません");
    }

    main.scrollTop = 600;
    await expect.poll(() => main.scrollTop).toBeGreaterThan(500);

    const mainRect = main.getBoundingClientRect();

    const visibleRow = [
      ...document.querySelectorAll<HTMLElement>(".memo-row"),
    ].find((row) => {
      const rect = row.getBoundingClientRect();

      return rect.top >= mainRect.top && rect.bottom <= mainRect.bottom;
    });

    if (visibleRow === undefined) {
      throw new Error("スクロール位置にメモ行がありません");
    }

    const scrollBefore = main.scrollTop;

    await userEvent.click(visibleRow);
    await expect
      .element(page.getByRole("heading", { name: "詳細" }))
      .toBeVisible();
    await expect.poll(() => main.scrollTop).toBe(0);

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags/3");
    await expect
      .poll(() => Math.abs(main.scrollTop - scrollBefore))
      .toBeLessThanOrEqual(20);
  });

  test("モバイルの戻るでタグ一覧へ移動する", async () => {
    await page.viewport(390, 844);
    const router = await renderApp("/tags/3");

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags");
  });

  test("数字でないタグ ID ではモバイルの戻るが一覧へ戻る", async () => {
    await page.viewport(390, 844);
    const router = await renderApp("/tags/not-a-number");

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

    await renderApp("/tags/2");

    await expect
      .element(page.getByText("このタグのメモはまだありません。"))
      .toBeVisible();
  });

  test("タグが存在しないときは「見つかりません」を出す", async () => {
    await renderApp("/tags/999");

    await expect
      .element(page.getByText(/タグが見つかりません。/u))
      .toBeVisible();
  });
});
