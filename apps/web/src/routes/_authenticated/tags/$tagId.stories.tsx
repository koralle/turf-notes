import { ORPCError } from "@orpc/client";
import { expect, screen, waitFor, within } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { mswHandlers } from "../../../mocks/browser";
import { defaultTags, mockImpl, rpcMockHandler } from "../../../mocks/rpc";
import { Route } from "./$tagId";

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: { path: "/tags/$tagId", params: { tagId: "3" }, route: Route },
    },
  },
  title: "Routes/TagPage",
});

/** タグ「展開」が付いたメモが並ぶ。 */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      await canvas.findByRole("heading", { name: "展開" })
    ).toBeInTheDocument();
    await expect(
      await canvas.findByText("ソダシは道中で力みが出た")
    ).toBeInTheDocument();
    await expect(
      await canvas.findByText("三連複の1点あたりの金額が多すぎる")
    ).toBeInTheDocument();
  },
});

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
  play: async ({ canvas, userEvent }) => {
    current = [...defaultTags];
    await userEvent.click(
      await canvas.findByRole("button", { name: "その他の操作" })
    );
    await userEvent.click(
      await screen.findByRole("menuitem", { name: /編集/u })
    );

    const nameField = await screen.findByLabelText("名前");

    await expect(nameField).toHaveValue("展開");
    await userEvent.clear(nameField);
    await userEvent.type(nameField, "レース展開");
    await userEvent.click(await screen.findByRole("button", { name: "保存" }));

    await expect(
      await canvas.findByRole("heading", { name: "レース展開" })
    ).toBeInTheDocument();
  },
});

/** 「…」→削除で確認ダイアログが開き、安全側のキャンセルにフォーカスが移る。 */
export const DeleteFlow = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole("button", { name: "その他の操作" })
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
    await expect(
      await screen.findByRole("button", { name: /キャンセル/u })
    ).toHaveFocus();

    await userEvent.click(
      await screen.findByRole("button", { name: /キャンセル/u })
    );

    await waitFor(() => {
      if (
        screen.queryByRole("heading", {
          name: "「展開」を削除しますか？",
        }) !== null
      ) {
        throw new Error("ダイアログが閉じていません");
      }
    });
  },
});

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
    tanstack: { router: { path: "/tags/$tagId", params: { tagId: "2" } } },
  },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText("このタグのメモはまだありません。")
    ).toBeInTheDocument();
  },
});

/** 存在しないタグ。空の一覧ではなく「見つかりません」を出す。 */
export const NotFound = meta.story({
  parameters: {
    tanstack: { router: { path: "/tags/$tagId", params: { tagId: "999" } } },
  },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText(/タグが見つかりません。/u)
    ).toBeInTheDocument();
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
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByText(/読み込みに失敗しました。/u)
    ).toBeInTheDocument();
  },
});
