import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { memoId, raceOf, tagId } from "@turf-notes/domain";
import { css } from "styled-system/css";

import { MemoList, MemoRow, MemoRowCard } from ".";
import preview from "../../../../.storybook/preview";

const withRouter = (memo: MemoSummary) => {
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/"] }),
    routeTree: createRootRoute({
      component: () => (
        // oxlint-disable-next-line panda-web/prefer-token -- Storybook decorator の表示幅
        <div className={css({ maxWidth: "900px", px: "3xl", py: "xl" })}>
          <MemoList memos={[memo]} />
        </div>
      ),
    }),
  });

  return <RouterProvider router={router} />;
};

const withRace: MemoSummary = {
  createdAt: Date.parse("2026-11-02T18:24:00+09:00"),
  updatedAt: Date.parse("2026-11-02T19:05:00+09:00"),
  excerpt: "道中で力みが出て、折り合いを欠いた。",
  heading: "ソダシは道中で力みが出た",
  id: memoId("01a175cd-b61e-7992-8d03-54303f56c654"),
  linkCount: 2,
  race: raceOf({
    date: "2026-11-02",
    name: "天皇賞(秋)",
    number: 11,
    venue: "東京",
  }),
  tags: [
    { id: tagId(1), kind: "horse", name: "ソダシ" },
    { id: tagId(5), kind: "theme", name: "展開" },
  ],
  title: "ソダシは道中で力みが出た",
};

const withoutRace: MemoSummary = {
  createdAt: Date.parse("2026-10-26T09:00:00+09:00"),
  updatedAt: Date.parse("2026-10-26T09:00:00+09:00"),
  excerpt: "三連複の1点あたりの金額が多すぎる。",
  heading:
    "三連複の1点あたりの金額が多すぎる。的中率ではなく回収率で見るべき。点数を絞る勇気を持つ。",
  id: memoId("01a175cd-b66d-7d8c-ab56-99e9e46cfefc"),
  linkCount: 1,
  race: null,
  tags: [{ id: tagId(7), kind: "theme", name: "買い方" }],
  title: null,
};

const editedNextDay: MemoSummary = {
  createdAt: Date.parse("2026-11-01T22:10:00+09:00"),
  excerpt: "4角で内からスッと上がって、そのまま押し切った。",
  heading: "武豊の騎乗。内枠からロスなく運び、直線でぴたりと抜け出した。",
  id: memoId("01a175cd-b700-7000-8000-000000000004"),
  linkCount: 0,
  race: raceOf({
    date: "2026-11-01",
    name: "エリザベス女王杯",
    number: 11,
    venue: "京都",
  }),
  tags: [{ id: tagId(2), kind: "person", name: "武豊" }],
  title: null,
  updatedAt: Date.parse("2026-11-02T08:30:00+09:00"),
};

const editedSameMinute: MemoSummary = {
  ...withoutRace,
  createdAt: Date.parse("2026-10-26T09:00:10+09:00"),
  id: memoId("01a175cd-b700-7000-8000-000000000005"),
  updatedAt: Date.parse("2026-10-26T09:00:50+09:00"),
};

const withoutMeta: MemoSummary = {
  createdAt: Date.parse("2026-11-02T09:00:00+09:00"),
  updatedAt: Date.parse("2026-11-02T09:00:00+09:00"),
  excerpt: "",
  heading: "メモだけの行",
  id: memoId("01a175cd-b700-7000-8000-000000000006"),
  linkCount: 0,
  race: null,
  tags: [],
  title: "メモだけの行",
};

const editedNextYear: MemoSummary = {
  ...withoutMeta,
  createdAt: Date.parse("2026-12-31T23:30:00+09:00"),
  heading: "年をまたいで更新したメモ",
  id: memoId("01a175cd-b700-7000-8000-000000000007"),
  title: "年をまたいで更新したメモ",
  updatedAt: Date.parse("2027-01-01T08:30:00+09:00"),
};

const meta = preview.meta({
  component: MemoRow,
  render: (args) => withRouter(args.memo),
  title: "Components/MemoRow",
});

export const WithRace = meta.story({ args: { memo: withRace } });

export const WithoutRace = meta.story({ args: { memo: withoutRace } });

/** 更新日は投稿日と別の日なので、更新の側にも日付が付く。 */
export const EditedNextDay = meta.story({ args: { memo: editedNextDay } });

/** 同じ分に保存しただけなら、投稿と同じ時刻を二度出さない。 */
export const EditedSameMinute = meta.story({
  args: { memo: editedSameMinute },
});

/** レース・タグ・参照の無い行。フッターに投稿と更新だけが残る。 */
export const WithoutMeta = meta.story({ args: { memo: withoutMeta } });

/** 年をまたぐ更新には年も付く。 */
export const EditedNextYear = meta.story({ args: { memo: editedNextYear } });

/** 検索結果。グループ見出しが無いので、投稿・更新とも日付を付ける。 */
export const SearchResult = meta.story({
  args: { memo: withRace },
  render: (args) => (
    // oxlint-disable-next-line panda-web/prefer-token -- Storybook decorator の表示幅
    <div className={css({ maxWidth: "900px", px: "3xl", py: "xl" })}>
      <MemoRowCard memo={args.memo} />
    </div>
  ),
});
