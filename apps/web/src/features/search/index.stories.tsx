import { RouterProvider } from "@tanstack/react-router";
import { memoId } from "@turf-notes/domain";
import { expect, screen } from "storybook/test";
import { css } from "styled-system/css";

import { SearchLauncher } from ".";
import preview from "../../../.storybook/preview";
import { mswHandlers } from "../../mocks/browser";
import { createTestRouter } from "../../mocks/router";
import {
  defaultMemos,
  mockImpl,
  rpcMockHandler,
  sodashiMemo,
} from "../../mocks/rpc";

const stage = css({ p: "xl", w: "244px" });

const meta = preview.meta({
  title: "Features / Search",
  render: () => (
    <div className={stage}>
      <RouterProvider
        router={createTestRouter(
          () => (
            <SearchLauncher />
          ),
          ["/memos/$memoId"],
          "/"
        )}
      />
    </div>
  ),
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
