import { ORPCError } from "@orpc/client";
import { RouterProvider } from "@tanstack/react-router";
import { memoId } from "@turf-notes/domain";
import { delay } from "msw";
import { expect, screen } from "storybook/test";
import { css } from "styled-system/css";

import { SearchProvider, SearchTrigger } from ".";
import preview from "../../../.storybook/preview";
import { mswHandlers } from "../../mocks/browser";
import { createTestRouter } from "../../mocks/router";
import {
  defaultMemos,
  mockImpl,
  rpcMockHandler,
  sodashiMemo,
} from "../../mocks/rpc";

// oxlint-disable-next-line panda-web/prefer-token -- Storybook decorator の表示幅
const stage = css({ p: "xl", w: "244px" });

const meta = preview.meta({
  title: "Features / Search",
  render: () => (
    <div className={stage}>
      <RouterProvider
        router={createTestRouter(
          () => (
            <SearchProvider>
              <SearchTrigger />
            </SearchProvider>
          ),
          ["/memos/$memoId"],
          "/"
        )}
      />
    </div>
  ),
});

/** 開いた直後の、まだ何も入力していない状態。 */
export const Idle = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "検索" }));

    await expect(await screen.findByLabelText("メモを検索")).toHaveFocus();
    await expect(
      screen.getByText("タイトル・本文・タグからメモを検索できます。")
    ).toBeInTheDocument();
  },
});

/** サイドバーの口から開き、一覧と同じ行の候補が出る。 */
export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "検索" }));

    const input = await screen.findByLabelText("メモを検索");

    await userEvent.type(input, "ソダシ");

    await expect(
      await screen.findByRole("option", {
        name: /ソダシは道中で力みが出た/u,
      })
    ).toBeInTheDocument();
  },
});

/** 初回の取得が終わらない状態。検索中と出す。 */
export const Loading = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(async ({ input }) => {
            if (input.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            await delay("infinite");

            return { items: [], nextCursor: null };
          }),
        },
      })
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "検索" }));

    const input = await screen.findByLabelText("メモを検索");

    await userEvent.type(input, "ソダシ");
    await expect(screen.getByText("検索中…")).toBeInTheDocument();
  },
});

/** 検索語に一致するメモが無い状態。 */
export const Empty = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) =>
            input.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: [], nextCursor: null }
          ),
        },
      })
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "検索" }));

    const input = await screen.findByLabelText("メモを検索");

    await userEvent.type(input, "ドウデュース");
    await expect(
      await screen.findByText(
        "「ドウデュース」に一致するメモはありませんでした。"
      )
    ).toBeInTheDocument();
  },
});

/** 取得に失敗した状態。再試行を出す。 */
export const ErrorState = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) => {
            if (input.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    ),
  ],
  name: "Error",
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "検索" }));

    const input = await screen.findByLabelText("メモを検索");

    await userEvent.type(input, "ソダシ");
    await expect(
      await screen.findByText("検索に失敗しました。")
    ).toBeInTheDocument();
    await expect(
      screen.getByText("通信状況を確認して、もう一度お試しください。")
    ).toBeInTheDocument();
    await expect(
      screen.getByRole("button", { name: "再試行" })
    ).toBeInTheDocument();
  },
});

const many = Array.from({ length: 20 }, (_, i) => ({
  ...sodashiMemo,
  excerpt: `抜粋 ${i}`,
  heading: `候補 ${i}`,
  id: memoId(`01a175cd-b61e-7992-8d03-54303f56${String(i).padStart(4, "0")}`),
}));

/** 候補が多い状態。候補側だけがスクロールする。 */
export const ManyResults = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) =>
            input.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: many, nextCursor: null }
          ),
        },
      })
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "検索" }));
    const input = await screen.findByLabelText("メモを検索");
    await userEvent.type(input, "候補");
    await expect(
      await screen.findByRole("option", { name: /候補 0/u })
    ).toBeInTheDocument();
  },
});

export default meta;
