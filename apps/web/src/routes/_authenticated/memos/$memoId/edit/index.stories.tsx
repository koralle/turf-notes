import { Route } from ".";
import preview from "../../../../../../.storybook/preview";
import { mswHandlers } from "../../../../../mocks/browser";
import {
  defaultMemoDetail,
  mockImpl,
  rpcMockHandler,
} from "../../../../../mocks/rpc";

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: {
        path: "/memos/$memoId/edit/",
        params: { memoId: defaultMemoDetail.id },
        route: Route,
      },
    },
  },
  title: "Routes/EditMemoPage",
});

/** 既存メモの内容が入力欄に入った状態。 */
export const Default = meta.story({});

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
});

/** 存在しないメモ。 */
export const NotFound = meta.story({
  parameters: {
    tanstack: {
      router: {
        path: "/memos/$memoId/edit/",
        params: { memoId: "01a175cd-b700-7000-8000-0000000000ff" },
      },
    },
  },
});
