import { expect, userEvent, within } from "storybook/test";

import preview from "../../../../../.storybook/preview";
import { mswHandlers } from "../../../../mocks/browser";
import {
  defaultMemoDetail,
  mockImpl,
  rpcMockHandler,
} from "../../../../mocks/rpc";
import { Route } from "./edit";

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: {
        path: "/memos/$memoId/edit",
        params: { memoId: defaultMemoDetail.id },
        route: Route,
      },
    },
  },
  title: "Routes/EditMemoPage",
});

/** 既存メモの内容が入力欄に入った状態。 */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(await canvas.findByLabelText("本文")).toHaveValue(
      defaultMemoDetail.body
    );
  },
});

/** 他の画面で先に保存されていたとき（409）、上書きせずに知らせる。 */
export const Conflict = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          update: mockImpl.memos.update.handler(({ errors }) => {
            throw errors["memo-conflict"]();
          }),
        },
      })
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.type(await canvas.findByLabelText("本文"), " 追記");
    await userEvent.click(await canvas.findByRole("button", { name: "保存" }));

    const errors = await canvas.findAllByText(
      "他の画面で更新されています。読み込み直してください"
    );

    await expect(errors.length).toBeGreaterThan(0);
  },
});

/** 存在しないメモ。 */
export const NotFound = meta.story({
  parameters: {
    tanstack: {
      router: {
        path: "/memos/$memoId/edit",
        params: { memoId: "01a175cd-b700-7000-8000-0000000000ff" },
      },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText(/メモが見つかりません。/u)
    ).toBeInTheDocument();
  },
});
