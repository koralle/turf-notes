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
import { expect } from "storybook/test";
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

/** 幅が足りないとサイドバー自体が畳まれる（タブバー側に切り替わる）ので、その場合は何も確かめない。 */
const isSidebarShown = () => window.matchMedia("(min-width: 768px)").matches;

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
  play: async ({ canvas }) => {
    if (!isSidebarShown()) {
      return;
    }

    await expect(
      await canvas.findByRole("link", { name: "新規メモを作成する" })
    ).toHaveAttribute("href", "/memos/new");

    await expect(
      await canvas.findByRole("link", { name: "タグ 16件" })
    ).toHaveAttribute("href", "/tags");

    // 最近のタグは使った順に10件まで。0件のタグは出さない。
    await expect(
      await canvas.findByRole("link", { name: "馬 キタサンブラック 4件" })
    ).toHaveAttribute("href", "/tags/1");
    await expect(
      canvas.queryByText("エリザベス女王杯")
    ).not.toBeInTheDocument();

    // 11件目以降があるので、切った位置に続きへの導線が出る。
    await expect(
      await canvas.findByRole("link", { name: "すべてのタグ" })
    ).toHaveAttribute("href", "/tags");

    await expect(
      canvas.getByRole("link", { current: "page" })
    ).toHaveTextContent("ホーム");
    await expect(canvas.getByText("koralle@example.com")).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "設定" })).toHaveAttribute(
      "href",
      "/settings"
    );
  },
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
  play: async ({ canvas }) => {
    if (!isSidebarShown()) {
      return;
    }

    await canvas.findByRole("link", { name: "新規メモを作成する" });

    // 取得中や失敗と見分けが付くよう、ここでは件数も「すべて」も出さない。
    await expect(
      canvas.queryByRole("link", { name: "タグ" })
    ).toBeInTheDocument();
    await expect(
      canvas.queryByRole("navigation", { name: "最近のタグ" })
    ).toBeNull();
    await expect(
      canvas.queryByRole("link", { name: "設定" })
    ).toBeInTheDocument();
  },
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
  play: async ({ canvas }) => {
    if (!isSidebarShown()) {
      return;
    }

    await expect(
      await canvas.findByRole("link", { name: "タグ 5件" })
    ).toBeInTheDocument();
    await expect(
      canvas.queryByRole("navigation", { name: "最近のタグ" })
    ).toBeNull();
  },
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
  play: async ({ canvas }) => {
    if (!isSidebarShown()) {
      return;
    }

    // 潰れた名前は title で読める。
    const longTag = await canvas.findByRole("link", {
      name: /サドラーズウェルズ系の底力/u,
    });

    await expect(longTag.querySelector("[title]")).toHaveAttribute(
      "title",
      "ニジンスキー（Nijinsky）＝サドラーズウェルズ系の底力とスタミナを再評価する"
    );
    await expect(await canvas.findByTitle(longUser.name)).toBeInTheDocument();
    await expect(canvas.getByTitle(longUser.email)).toBeInTheDocument();

    // 使っているタグが5件だけなので、続きへの導線は出ない。
    await expect(
      canvas.queryByRole("link", { name: "すべてのタグ" })
    ).toBeNull();
  },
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
  play: async ({ canvas, userEvent }) => {
    if (!isSidebarShown()) {
      return;
    }

    await expect(
      await canvas.findByText("タグを読み込めませんでした。")
    ).toBeInTheDocument();

    // 再試行してもう一度失敗する。失敗の表示はそのまま残る。
    await userEvent.click(canvas.getByRole("button", { name: "再試行" }));
    await expect(
      await canvas.findByText("タグを読み込めませんでした。")
    ).toBeInTheDocument();

    // タグ以外は生きているので、ナビと設定は使える。
    await expect(
      canvas.getByRole("link", { name: "ホーム" })
    ).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "設定" })).toHaveAttribute(
      "href",
      "/settings"
    );
  },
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
  play: async ({ canvas }) => {
    if (!isSidebarShown()) {
      return;
    }

    await expect(
      await canvas.findByRole("link", { name: "タグ 16件", current: "page" })
    ).toBeInTheDocument();

    // 最近のタグの行は現在地にならない。
    await expect(
      canvas.getByRole("link", { name: "馬 キタサンブラック 4件" })
    ).not.toHaveAttribute("aria-current");
  },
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
  play: async ({ canvas }) => {
    if (!isSidebarShown()) {
      return;
    }

    await expect(
      await canvas.findByRole("link", { current: "page" })
    ).toHaveAttribute("href", "/tags/2");

    // タグ一覧への「すべて」は現在地ではない（前方一致で光らない）。
    await expect(
      canvas.getByRole("link", { name: "すべてのタグ" })
    ).not.toHaveAttribute("aria-current");
  },
});
