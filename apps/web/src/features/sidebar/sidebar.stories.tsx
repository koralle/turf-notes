import { ORPCError } from "@orpc/client";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import type { TagKind, User } from "@turf-notes/domain";
import { tagId, userId } from "@turf-notes/domain";
import { css } from "styled-system/css";

import { Sidebar } from ".";
import preview from "../../../.storybook/preview";
import { mswHandlers } from "../../mocks/browser";
import { mockImpl, rpcMockHandler } from "../../mocks/rpc";

const makeTag = (
  id: number,
  name: string,
  kind: TagKind,
  memoCount: number,
  lastUsedAt: number | null
): TagWithCount => ({
  id: tagId(id),
  kind,
  lastUsedAt,
  memoCount,
  name,
});

const user: User = {
  email: "koralle@example.com",
  id: userId("user-1"),
  name: "koralle",
};

const longUser: User = {
  email: "koralle.turf-notes.workbench@example.com",
  id: userId("user-2"),
  name: "競馬メモ収集担当（koralle）",
};

/** よくある一覧。最近のタグは使用順に10件までで、11件目以降は出ない。 */
const tagsFixture: TagWithCount[] = [
  makeTag(1, "キタサンブラック", "horse", 4, 16_000),
  makeTag(2, "川田将雅", "person", 3, 15_000),
  makeTag(3, "東京芝2000", "theme", 5, 14_000),
  makeTag(4, "ダノンダックス", "horse", 1, 13_000),
  makeTag(5, "菅原明良", "person", 2, 12_000),
  makeTag(6, "ニジンスキー（Nijinsky）長距離血統検証メモ", "horse", 1, 11_000),
  makeTag(7, "道悪巧者・パワー型血統", "theme", 2, 10_000),
  makeTag(8, "戸崎圭太", "person", 1, 9000),
  makeTag(9, "シルバーステート", "horse", 1, 8000),
  makeTag(10, "ダービー", "theme", 1, 7000),
  makeTag(11, "フレンチデピュティ", "horse", 1, 6000),
  makeTag(12, "松山弘平", "person", 1, 5000),
  makeTag(13, "トニービン", "horse", 1, 4000),
  makeTag(14, "田辺裕信", "person", 1, 3000),
  makeTag(15, "エリザベス女王杯", "theme", 0, null),
  makeTag(16, "短期免許外国人", "horse", 0, null),
];

/** タグはあるが、まだどのメモにも付けていない。最近のタグ節は出ない。 */
const unusedTags: TagWithCount[] = [
  makeTag(1, "キタサンブラック", "horse", 0, null),
  makeTag(2, "川田将雅", "person", 0, null),
  makeTag(3, "東京芝2000", "theme", 0, null),
  makeTag(4, "ダノンダックス", "horse", 0, null),
  makeTag(5, "エリザベス女王杯", "theme", 0, null),
];

/** 省略記号に潰れる名前。タグ名と、足元のアカウント名・メールで確かめる。 */
const longTags: TagWithCount[] = [
  makeTag(
    1,
    "ニジンスキー（Nijinsky）＝サドラーズウェルズ系の底力とスタミナを再評価する",
    "horse",
    12,
    16_000
  ),
  makeTag(2, "川田将雅", "person", 3, 15_000),
  makeTag(
    3,
    "東京芝2000m・道悪・先行有利という3条件が重なったレースの反省",
    "theme",
    7,
    14_000
  ),
  makeTag(4, "ダノンダックス", "horse", 1, 13_000),
  makeTag(5, "菅原明良", "person", 2, 12_000),
];

// サイドバーは高さのある親の中でしか足元が下に落ちないので、画面いっぱいの箱に入れる。
const stage = css({ display: "flex", height: "100vh" });

const innerRoot = createRootRoute({ component: Sidebar });

// リンクと現在地の判定にだけ経路が要る。中身は描かない。
const routeTree = innerRoot.addChildren([
  createRoute({ getParentRoute: () => innerRoot, path: "/" }),
  createRoute({ getParentRoute: () => innerRoot, path: "/tags" }),
  createRoute({ getParentRoute: () => innerRoot, path: "/tags/$tagId" }),
  createRoute({ getParentRoute: () => innerRoot, path: "/settings" }),
]);

interface SidebarStoryArgs {
  path: string;
}

const renderSidebar = ({ path }: SidebarStoryArgs) => (
  <div className={stage}>
    <RouterProvider
      router={createRouter({
        history: createMemoryHistory({ initialEntries: [path] }),
        routeTree,
      })}
    />
  </div>
);

const meta = preview.type<{ args: SidebarStoryArgs }>().meta({
  title: "Features / Sidebar",
  args: {
    path: "/",
  },
  render: renderSidebar,
});

/** 新規作成の導線、ナビ、最近のタグ、足元のアカウント行がそろった通常の状態。 */
export const Default = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        me: mockImpl.me.handler(() => user),
        tags: { list: mockImpl.tags.list.handler(() => tagsFixture) },
      })
    ),
  ],
});

/** タグが未登録の初期状態。「最近のタグ」は消え、ナビと足元だけが残る。 */
export const EmptyTags = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        me: mockImpl.me.handler(() => user),
        tags: { list: mockImpl.tags.list.handler(() => []) },
      })
    ),
  ],
});

/** タグはあるが、まだどのメモにも付いていない。件数だけが出て一覧は空。 */
export const UnusedTags = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        me: mockImpl.me.handler(() => user),
        tags: { list: mockImpl.tags.list.handler(() => unusedTags) },
      })
    ),
  ],
});

/** 長いタグ名・アカウント名・メール。すべて省略記号に潰れる。 */
export const LongNames = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        me: mockImpl.me.handler(() => longUser),
        tags: { list: mockImpl.tags.list.handler(() => longTags) },
      })
    ),
  ],
});

/** タグの取得に失敗。空の一覧と見分けが付くよう、失敗と再試行を出す。 */
export const TagsError = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    ),
  ],
});

/** タグ一覧を開いている。ナビの「タグ」が現在地になる。 */
export const CurrentTags = meta.story({
  args: { path: "/tags" },
  loaders: [
    mswHandlers(
      rpcMockHandler({
        me: mockImpl.me.handler(() => user),
        tags: { list: mockImpl.tags.list.handler(() => tagsFixture) },
      })
    ),
  ],
});

/** タグを開いている。最近のタグの該当行が現在地になる。 */
export const CurrentTag = meta.story({
  args: { path: "/tags/2" },
  loaders: [
    mswHandlers(
      rpcMockHandler({
        me: mockImpl.me.handler(() => user),
        tags: { list: mockImpl.tags.list.handler(() => tagsFixture) },
      })
    ),
  ],
});
