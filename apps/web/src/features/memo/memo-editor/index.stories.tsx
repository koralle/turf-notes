import { ORPCError } from "@orpc/client";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { memoId, raceOf, tagId } from "@turf-notes/domain";
import { Button } from "@turf-notes/ui";
import type { ReactElement } from "react";
import { expect, userEvent } from "storybook/test";
import { css } from "styled-system/css";

import { MemoEditor } from ".";
import preview from "../../../../.storybook/preview";
import { mswHandlers } from "../../../mocks/browser";
import { mockImpl, rpcMockHandler } from "../../../mocks/rpc";

const existing: MemoDetail = {
  backlinks: [],
  body: "道中で力みが出て、折り合いを欠いた。\n\n| 項目 | 内容 |\n| --- | --- |\n| 馬場 | 稍重 |\n| ペース | スロー |\n\n- 次走は距離短縮で見直し\n\n詳しくは [JRA の開催情報](https://www.jra.go.jp/) を見る。",
  createdAt: Date.parse("2026-11-02T18:24:00+09:00"),
  updatedAt: Date.parse("2026-11-02T19:05:00+09:00"),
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
  updatedAt: Date.parse("2026-10-19T17:05:00+09:00"),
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

// AppShell の main と同じく、2 カラムの切り替えはこの器の幅で決まる。
const stage = css({ containerType: "inline-size", w: "full" });

const narrowStage = css({
  containerType: "inline-size",
  // oxlint-disable-next-line panda-web/prefer-token -- Storybook decorator の表示幅
  maxW: "768px",
  w: "full",
});

const narrow = [
  (Story: () => ReactElement) => (
    <div className={narrowStage}>
      <Story />
    </div>
  ),
];

const SavedTestPage = () => {
  const location = useLocation();
  const savedId = location.pathname.split("/")[2] ?? "";

  const created = "created" in location.search && location.search.created;

  const navigate = useNavigate();

  return (
    <div>
      <h1>保存しました</h1>
      <span>{savedId}</span>
      <Button
        onPress={() => {
          void navigate({
            params: { memoId: savedId },
            replace: true,
            to: "/memos/$memoId",
          });
        }}
        type="button"
      >
        メモを見る
      </Button>
      {created ? (
        <Button
          onPress={() => {
            void navigate({ replace: true, to: "/memos/new" });
          }}
          type="button"
        >
          新規メモ
        </Button>
      ) : null}
    </div>
  );
};

const withRouter = (memo: MemoDetail | undefined) => {
  const rootRoute = createRootRoute();

  const editorRoute = createRoute({
    component: () => (
      <div className={stage}>
        {memo === undefined ? <MemoEditor /> : <MemoEditor memo={memo} />}
      </div>
    ),
    getParentRoute: () => rootRoute,
    path: "/memos/new",
  });

  // 戻るボタンを押したときの遷移先。Storybook 上でも行き先を確かめられるようにする。
  const detailRoute = createRoute({
    component: () => {
      const { memoId: targetMemoId } = detailRoute.useParams();

      return (
        <div>
          <span>メモ詳細 </span>
          <span>{targetMemoId}</span>
        </div>
      );
    },
    getParentRoute: () => rootRoute,
    path: "/memos/$memoId",
  });

  const homeRoute = createRoute({
    component: () => <div>ホーム</div>,
    getParentRoute: () => rootRoute,
    path: "/",
  });

  const savedTestRoute = createRoute({
    component: SavedTestPage,
    getParentRoute: () => rootRoute,
    path: "/memos/$memoId/saved",
    validateSearch: (search: { created?: unknown }) =>
      search.created === true || search.created === "true"
        ? { created: true }
        : {},
  });

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/memos/new"] }),
    routeTree: rootRoute.addChildren([
      homeRoute,
      editorRoute,
      detailRoute,
      savedTestRoute,
    ]),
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
export const New = meta.story({});

/** 編集。読み込んだ内容が入り、下に投稿日時と更新日時が出る。 */
export const Edit = meta.story({ args: { memo: existing } });

/** タイトル・レース・タグ・参照の無いメモ。右の列は空のまま、投稿日時だけ出る（未編集なので更新は出ない）。 */
export const Minimal = meta.story({ args: { memo: minimal } });

/** 翌日に更新したメモ。更新日にも日付が付く。 */
export const EditedNextDay = meta.story({
  args: {
    memo: {
      ...existing,
      updatedAt: Date.parse("2026-11-03T08:30:00+09:00"),
    },
  },
});

/** 投稿と同じ分に保存しただけ。更新は出ず、投稿だけ。 */
export const EditedSameMinute = meta.story({
  args: {
    memo: {
      ...existing,
      updatedAt: Date.parse("2026-11-02T18:24:40+09:00"),
    },
  },
});

/** 本文が空のまま保存した状態。本文の見出しのすぐ下に理由が出て、本文にフォーカスが移る。 */
export const BodyRequired = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "保存" }));
    await expect(canvas.getByText("本文を入力してください")).toBeVisible();
  },
});

/** 3つ組がそろっていない状態で保存したとき。黙って捨てず、最初に空の欄へフォーカスが移る。 */
export const RaceIncomplete = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByLabelText("本文"));
    await userEvent.keyboard("道中で力みが出た。");
    const year = canvas.getByRole("spinbutton", { name: /^年/u });

    await userEvent.click(year);
    await userEvent.type(year, "20261102");
    await userEvent.click(canvas.getByRole("button", { name: "保存" }));
    await expect(
      canvas.getByText("開催日・競馬場・レース番号は3つそろえてください")
    ).toBeVisible();
    await expect(canvas.getByLabelText("競馬場")).toHaveFocus();
  },
});

/** ＋ タグから作ったタグは下書きとして積む。保存するまでサーバーには作らない。 */
export const PendingTag = meta.story({});

/** 保存がサーバーで失敗した状態。項目エラーとは分けて、保存のバーに出す。 */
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
});

/** スマホ幅。保存は上部バーに置く。 */
export const Mobile = meta.story({
  args: { memo: existing },
  globals: { viewport: { value: "375-812" } },
});

/** 狭いコンテナで属性パネルを閉じた状態。チップ行に要約を出す。 */
export const NarrowClosed = meta.story({
  args: { memo: existing },
  decorators: narrow,
});

/** 狭いコンテナで属性パネルを開いた状態。 */
export const NarrowPanelOpen = meta.story({
  args: { memo: existing },
  decorators: narrow,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "属性" }));
    await expect(
      canvas.getByRole("region", { name: "メモの属性" })
    ).toBeVisible();
  },
});

/** 狭いコンテナでレース未完了のエラーになった状態。パネルが自動で開く。 */
export const NarrowRaceIncomplete = meta.story({
  args: { memo: minimal },
  decorators: narrow,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "属性" }));
    const year = canvas.getByRole("spinbutton", { name: /^年/u });

    await userEvent.click(year);
    await userEvent.type(year, "20261102");
    await userEvent.click(canvas.getByRole("button", { name: "閉じる" }));
    await userEvent.click(canvas.getByRole("button", { name: "保存" }));
    await expect(
      canvas.getByText("開催日・競馬場・レース番号は3つそろえてください")
    ).toBeVisible();
    await expect(canvas.getByLabelText("競馬場")).toHaveFocus();
  },
});
