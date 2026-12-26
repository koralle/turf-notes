import preview from "../../../.storybook/preview";
import { mswHandlers } from "../../mocks/browser";
import {
  defaultMemos,
  mockImpl,
  rpcMockHandler,
  sodashiMemo,
} from "../../mocks/rpc";
import { Route } from "./search";

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: {
        route: Route,
      },
    },
  },
  title: "Routes/SearchPage",
});

/** 検索語に一致するメモの一覧。 */
export const Default = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) =>
            input.q === "ソダシ"
              ? { items: [sodashiMemo], nextCursor: null }
              : { items: defaultMemos, nextCursor: null }
          ),
        },
      })
    ),
  ],
  parameters: { tanstack: { router: { query: { q: "ソダシ" } } } },
});

/** 一致するメモが無い検索結果。 */
export const Empty = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(() => ({
            items: [],
            nextCursor: null,
          })),
        },
      })
    ),
  ],
  parameters: {
    tanstack: { router: { query: { q: "ドウデュース" } } },
  },
});

export default meta;
