import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { memoId, raceOf, tagId } from "@turf-notes/domain";

import { MemoEditor } from ".";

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

const meta = {
  component: MemoEditor,
  parameters: { layout: "fullscreen" },
  render: (args) => withRouter(args.memo),
  title: "Components/MemoEditor",
} satisfies Meta<typeof MemoEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 新規。本文が空なので保存は押せない。右の列にレース・タグ・参照を並べる。 */
export const New: Story = {};

/** 編集。読み込んだ内容が入り、下に投稿日時が出る。 */
export const Edit: Story = { args: { memo: existing } };
