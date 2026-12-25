import { expect, screen, waitFor, within } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { mswHandlers } from "../../../mocks/browser";
import { defaultTags, mockImpl, rpcMockHandler } from "../../../mocks/rpc";
import { Route } from "./index";

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: {
        route: Route,
      },
    },
  },
  title: "Routes/TagsPage",
});

/** 種類ごとにグループ化されたタグ一覧。 */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const main = within(await within(canvasElement).findByRole("main"));

    await expect(
      await main.findByRole("heading", { name: "タグ" })
    ).toBeInTheDocument();
    await expect(
      await main.findByRole("link", { name: /ソダシ/u })
    ).toBeInTheDocument();
    await expect(
      await main.findByRole("link", { name: /武豊/u })
    ).toBeInTheDocument();
    await expect(
      await main.findByRole("link", { name: /展開/u })
    ).toBeInTheDocument();
  },
});

/**
 * 編集・削除が一覧へ反映されるモック。閉じ込めた配列を書き換えるので、
 * 保存後の再取得でも新しい形が返る。
 */
const statefulTags = () =>
  rpcMockHandler({
    tags: {
      delete: mockImpl.tags.delete.handler(({ input }) => {
        current = current.filter((tag) => tag.id !== input.id);

        return { ok: true };
      }),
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
  });

let current = [...defaultTags];

/** 「…」→編集で名前を変えると、一覧の表示も変わる。 */
export const EditFlow = meta.story({
  loaders: [mswHandlers(statefulTags())],
  play: async ({ canvas, canvasElement, userEvent }) => {
    current = [...defaultTags];
    await userEvent.click(
      await canvas.findByRole("button", { name: "ソダシのその他の操作" })
    );
    await userEvent.click(
      await screen.findByRole("menuitem", { name: /編集/u })
    );

    const nameField = await screen.findByLabelText("名前");

    await userEvent.clear(nameField);
    await userEvent.type(nameField, "白毛のソダシ");
    await userEvent.click(await screen.findByRole("button", { name: "保存" }));

    // サイドバーにも同じタグへのリンクがあるので、main の中の一覧で見る。
    const main = within(await within(canvasElement).findByRole("main"));

    await expect(
      await main.findByRole("link", { name: /白毛のソダシ/u })
    ).toBeInTheDocument();
  },
});

/** 「…」→削除の確認を経ると、一覧から消える。 */
export const DeleteFlow = meta.story({
  loaders: [mswHandlers(statefulTags())],
  play: async ({ canvas, canvasElement, userEvent }) => {
    current = [...defaultTags];
    await userEvent.click(
      await canvas.findByRole("button", { name: "展開のその他の操作" })
    );
    await userEvent.click(
      await screen.findByRole("menuitem", { name: /削除/u })
    );

    await expect(
      await screen.findByRole("heading", { name: "「展開」を削除しますか？" })
    ).toBeInTheDocument();
    await expect(
      await screen.findByText(/タグ付けは外れます/u)
    ).toBeInTheDocument();

    await userEvent.click(await screen.findByRole("button", { name: "削除" }));

    const main = within(canvasElement);

    await waitFor(() => {
      if (main.queryByRole("link", { name: /展開/u }) !== null) {
        throw new Error("削除したタグが一覧に残っています");
      }
    });
  },
});

/** タグが1つも無い初期状態。 */
export const Empty = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        tags: { list: mockImpl.tags.list.handler(() => []) },
      })
    ),
  ],
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText(
        "タグはまだありません。メモを作るときにタグを付けられます。"
      )
    ).toBeInTheDocument();
  },
});
