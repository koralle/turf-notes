import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import type { TagKind } from "@turf-notes/domain";
import { tagId, userId } from "@turf-notes/domain";
import { expect } from "storybook/test";
import { css } from "styled-system/css";

import { Sidebar } from ".";
import preview from "../../../.storybook/preview";
import { meQuery, tagsQuery } from "../../rpc/queries";

const user = {
  email: "koralle@example.com",
  id: userId("user-1"),
  name: "koralle",
};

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

// サイドバーは高さのある親の中でしか足元が下に落ちないので、画面いっぱいの箱に入れる。
const stage = css({ display: "flex", height: "100vh" });

const SidebarStage = () => (
  <div className={stage}>
    <Sidebar />
  </div>
);

const rootRoute = createRootRoute({ component: SidebarStage });

// リンクと現在地の判定にだけ経路が要る。中身は描かない。
const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: "/" }),
  createRoute({ getParentRoute: () => rootRoute, path: "/tags" }),
  createRoute({ getParentRoute: () => rootRoute, path: "/tags/$tagId" }),
  createRoute({ getParentRoute: () => rootRoute, path: "/settings" }),
]);

interface SidebarStoryArgs {
  initialPath: string;
  tags: TagWithCount[];
}

const renderSidebar = ({ initialPath, tags }: SidebarStoryArgs) => {
  // アプリと同じく、loader が温めたキャッシュを読むだけの状態で描く（通信はしない）。
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  queryClient.setQueryData(tagsQuery.queryKey, tags);
  queryClient.setQueryData(meQuery.queryKey, user);

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    routeTree,
  });

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};

const meta = preview.type<{ args: SidebarStoryArgs }>().meta({
  title: "Features / Sidebar",
  args: {
    initialPath: "/",
    tags: tagsFixture,
  },
  render: renderSidebar,
});

/** 新規作成の導線、ナビ、最近のタグ、足元のアカウント行がそろった通常の状態。 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    // 幅が足りないとサイドバー自体が畳まれる（タブバー側に切り替わる）。
    if (!window.matchMedia("(min-width: 768px)").matches) {
      return;
    }

    await expect(
      await canvas.findByRole("link", { name: "新規メモを作成する" })
    ).toHaveAttribute("href", "/memos/new");

    await expect(
      canvas.getByRole("link", { name: "タグ 16件" })
    ).toHaveAttribute("href", "/tags");

    // 最近のタグは使った順に10件まで。0件のタグは出さない。
    await expect(
      canvas.getByRole("link", { name: "馬 キタサンブラック 4件" })
    ).toHaveAttribute("href", "/tags/1");
    await expect(
      canvas.queryByText("エリザベス女王杯")
    ).not.toBeInTheDocument();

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
  args: {
    tags: [],
  },
  play: async ({ canvas }) => {
    if (!window.matchMedia("(min-width: 768px)").matches) {
      return;
    }

    await canvas.findByRole("link", { name: "新規メモを作成する" });

    await expect(
      canvas.queryByRole("navigation", { name: "最近のタグ" })
    ).toBeNull();
    await expect(canvas.queryByText("16")).not.toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: "設定" })
    ).toBeInTheDocument();
  },
});
