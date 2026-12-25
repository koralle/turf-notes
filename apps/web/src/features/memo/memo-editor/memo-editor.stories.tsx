import { ORPCError } from "@orpc/client";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { memoId, raceOf, tagId } from "@turf-notes/domain";
import { expect, screen, userEvent, within } from "storybook/test";

import { MemoEditor } from ".";
import preview from "../../../../.storybook/preview";
import { mswHandlers } from "../../../mocks/browser";
import { mockImpl, rpcMockHandler } from "../../../mocks/rpc";

const existing: MemoDetail = {
  backlinks: [],
  body: "道中で力みが出て、折り合いを欠いた。\n\n- 次走は距離短縮で見直し",
  createdAt: Date.parse("2026-11-02T18:24:00+09:00"),
  excerpt: "道中で力みが出て、折り合いを欠いた。",
  heading: "ソダシは道中で力みが出た",
  id: memoId("01a175cd-b61e-7992-8d03-54303f56c654"),
  linkCount: 2,
  links: [
    {
      heading: "三連複の1点あたりの金額が多すぎる",
      id: memoId("01a175cd-b66d-7d8c-ab56-99e9e46cfefc"),
    },
  ],
  race: raceOf({
    date: "2026-11-02",
    name: "天皇賞(秋)",
    number: 11,
    venue: "東京",
  }),
  tags: [
    { id: tagId(1), kind: "horse", name: "ソダシ" },
    { id: tagId(3), kind: "theme", name: "展開" },
  ],
  title: "ソダシは道中で力みが出た",
  version: 1,
};

/** タイトルもレースもタグも無いメモ。見出しは本文の1行目から作られる。 */
const minimal: MemoDetail = {
  backlinks: [],
  body: "秋華賞は前残りだった。\n\n- 馬場は内有利",
  createdAt: Date.parse("2026-10-19T17:05:00+09:00"),
  excerpt: "秋華賞は前残りだった。",
  heading: "秋華賞は前残りだった",
  id: memoId("01a175cd-b6a0-7000-8000-000000000001"),
  linkCount: 0,
  links: [],
  race: null,
  tags: [],
  title: null,
  version: 3,
};

const withRouter = (memo: MemoDetail | undefined) => {
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/memos/new"] }),
    routeTree: createRootRoute({
      component: () =>
        memo === undefined ? <MemoEditor /> : <MemoEditor memo={memo} />,
    }),
  });

  return <RouterProvider router={router} />;
};

const meta = preview.meta({
  component: MemoEditor,
  parameters: { layout: "fullscreen" },
  render: (args) => withRouter(args.memo),
  title: "Components/MemoEditor",
});

/**
 * 新規。右の列にレース・タグ・参照を並べる。
 * 本文が空でも「保存」は押せて、送信してから理由を出す。
 */
export const New = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      await canvas.findByRole("button", { name: "保存" })
    ).toBeEnabled();
  },
});

/** 編集。読み込んだ内容が入り、下に投稿日時が出る。 */
export const Edit = meta.story({ args: { memo: existing } });

/** タイトル・レース・タグ・参照の無いメモ。右の列は空のまま、投稿日時だけ出る。 */
export const Minimal = meta.story({ args: { memo: minimal } });

/** 本文が空のまま保存した状態。本文の見出しのすぐ下に理由が出て、本文にフォーカスが移る。 */
export const BodyRequired = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(await canvas.findByRole("button", { name: "保存" }));

    await expect(
      await canvas.findByText("本文を入力してください")
    ).toBeVisible();
    await expect(await canvas.findByLabelText("本文")).toHaveFocus();
  },
});

/** 3つ組がそろっていない状態で保存したとき。黙って捨てず、最初に空の欄へフォーカスが移る。 */
export const RaceIncomplete = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.type(
      await canvas.findByLabelText("本文"),
      "道中で力みが出た。"
    );
    await userEvent.click(
      await canvas.findByRole("button", { name: /競馬場/u })
    );
    // 一覧はポータルに出るので、canvas の外から引く。
    await userEvent.click(await screen.findByRole("option", { name: "東京" }));
    await userEvent.click(await canvas.findByRole("button", { name: "保存" }));

    await expect(
      await canvas.findByText("開催日・競馬場・レース番号は3つそろえてください")
    ).toBeVisible();
  },
});

/** ＋ タグから作ったタグは下書きとして積む。保存するまでサーバーには作らない。 */
export const PendingTag = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole("button", { name: "タグを追加" })
    );
    await userEvent.type(
      await screen.findByLabelText("タグを検索・追加"),
      "イクイノックス{Enter}"
    );
    await userEvent.click(await screen.findByRole("button", { name: "完了" }));

    const grid = await canvas.findByRole("grid", { name: "タグ" });

    await expect(grid.querySelectorAll('[role="row"]').length).toBe(1);
  },
});

/** 保存がサーバーで失敗した状態。項目エラーとは分けて、保存バーの側に出す。 */
export const SaveFailed = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        memos: {
          create: mockImpl.memos.create.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.type(await canvas.findByLabelText("本文"), "メモ");
    await userEvent.click(await canvas.findByRole("button", { name: "保存" }));

    const errors = await canvas.findAllByText("保存に失敗しました");

    await expect(errors.length).toBeGreaterThan(0);
  },
});

/** スマホ幅。保存は画面下のバーに移る。 */
export const Mobile = meta.story({
  args: { memo: existing },
  globals: { viewport: { value: "375-812" } },
});
