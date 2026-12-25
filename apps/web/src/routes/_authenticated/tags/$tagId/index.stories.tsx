import { ORPCError } from "@orpc/client";

import preview from "../../../../../.storybook/preview";
import { mswHandlers } from "../../../../mocks/browser";
import { defaultTags, mockImpl, rpcMockHandler } from "../../../../mocks/rpc";
import { Route } from "./";

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: { path: "/tags/$tagId/", params: { tagId: "3" }, route: Route },
    },
  },
  title: "Routes/TagPage",
});

/** タグ「展開」が付いたメモが並ぶ。 */
export const Default = meta.story({});

/** 編集が一覧へ反映されるモック（保存後の再取得でも新しい名前が返る）。 */
let current = [...defaultTags];

const statefulTags = () =>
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
  });

/** 編集で名前を変えると、見出しも変わる。 */
export const EditFlow = meta.story({
  loaders: [mswHandlers(statefulTags())],
});

/** 「…」→削除で確認ダイアログが開き、安全側のキャンセルにフォーカスが移る。 */
export const DeleteFlow = meta.story({});

/** タグはあるが、メモが1件も付いていない状態。 */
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
    tanstack: { router: { path: "/tags/$tagId/", params: { tagId: "2" } } },
  },
});

/** 存在しないタグ。空の一覧ではなく「見つかりません」を出す。 */
export const NotFound = meta.story({
  parameters: {
    tanstack: { router: { path: "/tags/$tagId/", params: { tagId: "999" } } },
  },
});

/** メモ取得がサーバーエラーになった状態（`ReadError`）。 */
export const LoadError = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    ),
  ],
});
