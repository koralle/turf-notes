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

/** 見出し・本文・参照しているメモと、投稿日時・更新日時が出る通常表示。 */
export const Default = meta.story({});

/** 未編集のメモ。更新は出ず、投稿だけ。 */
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

/** 翌日に更新したメモ。更新の側にも日付が付く。 */
export const EditedNextDay = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => ({
            ...defaultMemoDetail,
            updatedAt: Date.parse("2026-11-03T08:30:00+09:00"),
          })),
        },
      })
    ),
  ],
});

/** 投稿と同じ分に保存しただけ。更新は出ず、投稿だけ。 */
export const EditedSameMinute = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => ({
            ...defaultMemoDetail,
            updatedAt: Date.parse("2026-11-02T18:24:40+09:00"),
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
