import { ORPCError } from "@orpc/client";

import preview from "../../../../../.storybook/preview";
import { mswHandlers } from "../../../../mocks/browser";
import {
  defaultMemoDetail,
  mockImpl,
  rpcMockHandler,
} from "../../../../mocks/rpc";
import { Route } from "./";

const UNKNOWN_MEMO_ID = "01a175cd-b700-7000-8000-0000000000ff";

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: {
        path: "/memos/$memoId/",
        params: { memoId: defaultMemoDetail.id },
        route: Route,
      },
    },
  },
  title: "Routes/MemoDetailPage",
});

/** 見出し・本文・参照しているメモと、投稿日時・最終更新が出る通常表示。 */
export const Default = meta.story({});

/** 未編集のメモ。最終更新は出ず、投稿だけ。 */
export const Unedited = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => ({
            ...defaultMemoDetail,
            updatedAt: defaultMemoDetail.createdAt,
          })),
        },
      })
    ),
  ],
});

/** 「…」→削除で確認ダイアログが開き、安全側のキャンセルにフォーカスが移る。 */
export const DeleteFlow = meta.story({});

/** 存在しないメモ。取得の失敗ではなく「見つかりません」を出す。 */
export const NotFound = meta.story({
  parameters: {
    tanstack: {
      router: { path: "/memos/$memoId/", params: { memoId: UNKNOWN_MEMO_ID } },
    },
  },
});

/** uuid でない id は問い合わせず、「見つかりません」を出す。 */
export const InvalidId = meta.story({
  parameters: {
    tanstack: {
      router: { path: "/memos/$memoId/", params: { memoId: "not-a-uuid" } },
    },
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
});
