import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../../mocks/route.test-utils";
import { defaultTags, mockImpl, rpcMockHandler } from "../../../mocks/rpc";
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
