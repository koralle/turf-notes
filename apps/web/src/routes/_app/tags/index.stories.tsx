import { expect, within } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { mswHandlers } from "../../../mocks/browser";
import { mockImpl, rpcMockHandler } from "../../../mocks/rpc";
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
    await expect(main.getByRole("link", { name: /武豊/u })).toBeInTheDocument();
    await expect(main.getByRole("link", { name: /展開/u })).toBeInTheDocument();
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
