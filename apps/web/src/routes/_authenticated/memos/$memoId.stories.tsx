import { ORPCError } from "@orpc/client";
import { expect, screen, waitFor, within } from "storybook/test";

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

    const backLink = await canvas.findByRole("link", {
      name: "メモ一覧に戻る",
    });

    await expect(backLink).toHaveAttribute("href", "/");
    backLink.focus();
    await expect(backLink).toHaveFocus();
    await expect(
      await canvas.findByText("参照しているメモ")
    ).toBeInTheDocument();
    await expect(
      await canvas.findByText("三連複の1点あたりの金額が多すぎる")
    ).toBeInTheDocument();
  },
});

/** 「…」→削除で確認ダイアログが開き、安全側のキャンセルにフォーカスが移る。 */
export const DeleteFlow = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: "その他の操作" })
    );
    // メニューとダイアログはポータルに出るので、画面全体から探す。
    await userEvent.click(
      await screen.findByRole("menuitem", { name: /削除/u })
    );

    await expect(
      await screen.findByRole("heading", {
        name: "このメモを削除しますか？",
      })
    ).toBeInTheDocument();
    await expect(
      await screen.findByRole("button", { name: /キャンセル/u })
    ).toHaveFocus();

    await userEvent.click(
      await screen.findByRole("button", { name: /キャンセル/u })
    );

    // 閉じるアニメーションの間も要素は残るので、消えるまで待つ。
    await waitFor(() => {
      if (
        screen.queryByRole("heading", {
          name: "このメモを削除しますか？",
        }) !== null
      ) {
        throw new Error("ダイアログが閉じていません");
      }
    });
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
