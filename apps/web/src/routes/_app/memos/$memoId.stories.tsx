import { ORPCError } from "@orpc/client";
import { expect, within } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { mswHandlers } from "../../../mocks/browser";
import {
  defaultMemoDetail,
  mockImpl,
  rpcMockHandler,
} from "../../../mocks/rpc";
import { Route } from "./$memoId";

const UNKNOWN_MEMO_ID = "01a175cd-b700-7000-8000-0000000000ff";

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: {
        path: "/memos/$memoId",
        params: { memoId: defaultMemoDetail.id },
        route: Route,
      },
    },
  },
  title: "Routes/MemoDetailPage",
});

/** 見出し・本文・参照しているメモが出る通常表示。 */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      await canvas.findByRole("heading", { name: defaultMemoDetail.heading })
    ).toBeInTheDocument();
    await expect(canvas.getByText("参照しているメモ")).toBeInTheDocument();
    await expect(
      canvas.getByText("→ 三連複の1点あたりの金額が多すぎる")
    ).toBeInTheDocument();
  },
});

/** 存在しないメモ。取得の失敗ではなく「見つかりません」を出す。 */
export const NotFound = meta.story({
  parameters: {
    tanstack: {
      router: { path: "/memos/$memoId", params: { memoId: UNKNOWN_MEMO_ID } },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText(/メモが見つかりません。/u)
    ).toBeInTheDocument();
  },
});

/** uuid でない id は問い合わせず、「見つかりません」を出す。 */
export const InvalidId = meta.story({
  parameters: {
    tanstack: {
      router: { path: "/memos/$memoId", params: { memoId: "not-a-uuid" } },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText(/メモが見つかりません。/u)
    ).toBeInTheDocument();
  },
});

/** 取得がサーバーエラーになった状態（`ReadError`）。 */
export const LoadError = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    ),
  ],
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText(/読み込みに失敗しました。/u)
    ).toBeInTheDocument();
  },
});
