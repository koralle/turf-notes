import { ORPCError } from "@orpc/client";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../../mocks/route.test-utils";
import {
  defaultMemos,
  defaultTags,
  mockImpl,
  page2Memo,
  rpcMockHandler,
} from "../../../mocks/rpc";
import "./$tagId";
import "./index";

describe("タグ一覧", () => {
  test("編集・削除のダイアログを開いて閉じられる", async () => {
    await renderApp("/tags");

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

  test("編集すると一覧の表示も変わる", async () => {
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

    await renderApp("/tags");

    await userEvent.click(
      page.getByRole("button", { name: "ソダシのその他の操作" })
    );
    await userEvent.click(page.getByRole("menuitem", { name: /編集/u }));

    const nameField = page.getByLabelText("名前");

    await userEvent.clear(nameField);
    await userEvent.type(nameField, "白毛のソダシ");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    const main = page.getByRole("main");

    await expect
      .element(main.getByRole("link", { name: /白毛のソダシ/u }))
      .toBeVisible();
  });

  test("削除すると一覧から消える", async () => {
    let current = [...defaultTags];

    network.use(
      rpcMockHandler({
        tags: {
          delete: mockImpl.tags.delete.handler(({ input }) => {
            current = current.filter((tag) => tag.id !== input.id);

            return { ok: true };
          }),
          list: mockImpl.tags.list.handler(() => current),
        },
      })
    );

    await renderApp("/tags");

    await userEvent.click(
      page.getByRole("button", { name: "展開のその他の操作" })
    );
    await userEvent.click(page.getByRole("menuitem", { name: /削除/u }));
    await expect
      .element(page.getByRole("heading", { name: "「展開」を削除しますか？" }))
      .toBeVisible();
    await expect.element(page.getByText(/タグ付けは外れます/u)).toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "削除" }));

    const main = page.getByRole("main");

    await expect
      .element(main.getByRole("link", { name: /展開/u }))
      .not.toBeInTheDocument();
  });

  test("タグが無いときは空の状態を出す", async () => {
    network.use(
      rpcMockHandler({
        tags: {
          list: mockImpl.tags.list.handler(() => []),
        },
      })
    );

    await renderApp("/tags");

    await expect
      .element(
        page.getByText(
          "タグはまだありません。メモを作るときにタグを付けられます。"
        )
      )
      .toBeVisible();
  });

  test("タグが付いている種類だけを見出しにする", async () => {
    network.use(
      rpcMockHandler({
        tags: {
          list: mockImpl.tags.list.handler(() => defaultTags.slice(0, 1)),
        },
      })
    );

    await renderApp("/tags");

    const main = page.getByRole("main");

    await expect
      .element(main.getByRole("link", { name: /ソダシ/u }))
      .toBeVisible();
    await expect
      .element(main.getByRole("heading", { name: "馬" }))
      .toBeVisible();
    await expect
      .element(main.getByRole("heading", { name: "人" }))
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
