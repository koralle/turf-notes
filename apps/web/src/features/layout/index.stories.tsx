import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import type { TagKind } from "@turf-notes/domain";
import { tagId, userId } from "@turf-notes/domain";
import { expect, within } from "storybook/test";
import { css } from "styled-system/css";

import { AppShell } from ".";
import preview from "../../../.storybook/preview";
import { tagsQuery, meQuery } from "../../rpc/queries";

const userFixture = {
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

const manyTagsFixture: TagWithCount[] = [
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

const mainPreviewStyle = css({
  color: "textSecondary",
  fontSize: "ui",
  p: { base: "xl", md: "4xl" },
});

const ShellLayout = () => (
  <AppShell>
    <Outlet />
  </AppShell>
);

const HomePreview = () => (
  <div className={mainPreviewStyle}>
    <h1
      className={css({
        color: "textPrimary",
        fontSize: "display",
        textStyle: "heading",
      })}
    >
      メモ
    </h1>
    <p className={css({ mt: "md" })}>タイムライン表示領域</p>
  </div>
);

const TagsPreview = () => (
  <div className={mainPreviewStyle}>
    <h1
      className={css({
        color: "textPrimary",
        fontSize: "display",
        textStyle: "heading",
      })}
    >
      タグ
    </h1>
    <p className={css({ mt: "md" })}>全タグ一覧ページ</p>
  </div>
);

const TagDetailPreview = () => (
  <div className={mainPreviewStyle}>
    <h1
      className={css({
        color: "textPrimary",
        fontSize: "display",
        textStyle: "heading",
      })}
    >
      タグ詳細
    </h1>
    <p className={css({ mt: "md" })}>選択したタグのメモ一覧</p>
  </div>
);

const SettingsPreview = () => (
  <div className={mainPreviewStyle}>
    <h1
      className={css({
        color: "textPrimary",
        fontSize: "display",
        textStyle: "heading",
      })}
    >
      設定
    </h1>
    <p className={css({ mt: "md" })}>設定ページ</p>
  </div>
);

const rootRoute = createRootRoute({ component: ShellLayout });

const routeTree = rootRoute.addChildren([
  createRoute({
    component: HomePreview,
    getParentRoute: () => rootRoute,
    path: "/",
    staticData: { topBar: true },
  }),
  createRoute({
    component: TagsPreview,
    getParentRoute: () => rootRoute,
    path: "/tags",
    staticData: { topBar: true },
  }),
  createRoute({
    component: TagDetailPreview,
    getParentRoute: () => rootRoute,
    path: "/tags/$tagId",
  }),
  createRoute({
    component: SettingsPreview,
    getParentRoute: () => rootRoute,
    path: "/settings",
    staticData: { topBar: true },
  }),
]);

interface ShellStoryArgs {
  initialPath: string;
  tags: TagWithCount[];
}

const renderShell = ({ initialPath, tags }: ShellStoryArgs) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  queryClient.setQueryData(tagsQuery.queryKey, tags);
  queryClient.setQueryData(meQuery.queryKey, userFixture);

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

const meta = preview.type<{ args: ShellStoryArgs }>().meta({
  args: {
    initialPath: "/",
    tags: manyTagsFixture,
  },
  render: renderShell,
  title: "Components/AppShell",
});

/** 登録タグが多くても最近の10件のみアイコン付きでフラット列挙し、0件タグは出さない。 */
export const ManyTags = meta.story({
  play: async ({ canvasElement }) => {
    if (!window.matchMedia("(min-width: 768px)").matches) {
      return;
    }

    const canvas = within(canvasElement);

    await expect(
      canvas.getByRole("complementary", { name: "ナビゲーション" })
    ).toBeVisible();
    await expect(canvas.getByRole("main")).toHaveAttribute(
      "id",
      "main-content"
    );

    const skip = await canvas.findByRole("link", {
      name: "メインコンテンツへスキップ",
    });

    await expect(skip).toHaveAttribute("href", "#main-content");

    // 通常は読み上げ用に隠れていて、フォーカスで見える。
    // Panda の _focusVisible は [data-focus-visible] にも当たるので、
    // 疑似クラスの当たり方に依らず、詳細度の約束だけを確かめられる。
    await expect(getComputedStyle(skip).width).toBe("1px");

    skip.dataset["focusVisible"] = "";

    await expect(getComputedStyle(skip).width).not.toBe("1px");
    await expect(getComputedStyle(skip).position).toBe("fixed");

    delete skip.dataset["focusVisible"];

    const recentNav = await canvas.findByRole("navigation", {
      name: "最近のタグ",
    });

    // 見出しの行に「すべて」の導線が入るので、タグの行だけを数える。
    const tagLinks = within(recentNav)
      .getAllByRole("link")
      .filter((link) => (link.getAttribute("href") ?? "").startsWith("/tags/"));

    await expect(tagLinks).toHaveLength(10);

    await expect(within(recentNav).queryByText("エリザベス女王杯")).toBeNull();
    await expect(within(recentNav).queryByText("短期免許外国人")).toBeNull();

    const mainNav = canvas.getByRole("navigation", { name: "メイン" });
    await expect(
      within(mainNav).getByRole("link", { name: "タグ 16件" })
    ).toHaveAttribute("href", "/tags");

    // 新規作成の導線。足元の行はユーザー情報と設定の導線を兼ねる。
    const cta = canvas.getByRole("link", { name: "新規メモ" });

    await expect(cta).toHaveAttribute("href", "/memos/new");

    // 長いタグ名があっても列は clamp(14rem, 18vi, 17rem) に収まり、CTA はその内側に入る。
    // min-width: auto のままだと長いタグ名で列が押し広げられ、ここが 319px になる。
    await expect(cta.getBoundingClientRect().width).toBeLessThan(300);

    await expect(canvas.getByText("koralle")).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: /設定/u })).toHaveAttribute(
      "href",
      "/settings"
    );

    const currentLinks = canvas.getAllByRole("link", { current: "page" });

    // ブランドと下の「ホーム」行の両方が現在地になる。
    await expect(currentLinks).toHaveLength(2);
    await expect(currentLinks[0]).toHaveTextContent("Turf Notes");
    await expect(currentLinks[1]).toHaveTextContent("ホーム");

    await expect(
      within(recentNav).getByRole("link", {
        name: "馬 キタサンブラック メモ4件",
      })
    ).toBeInTheDocument();
    await expect(
      within(recentNav).getByRole("link", { name: "人 川田将雅 メモ3件" })
    ).toBeInTheDocument();
    await expect(
      within(recentNav).getByRole("link", { name: "主題 東京芝2000 メモ5件" })
    ).toBeInTheDocument();
  },
});

/** サイドバーの最近使ったタグを選択中の状態。 */
export const ActiveTag = meta.story({
  args: {
    initialPath: "/tags/1",
    tags: manyTagsFixture,
  },
  play: async ({ canvasElement }) => {
    if (!window.matchMedia("(min-width: 768px)").matches) {
      return;
    }

    const canvas = within(canvasElement);
    await canvas.findByRole("navigation", { name: "最近のタグ" });

    const currentLinks = canvas.getAllByRole("link", { current: "page" });

    await expect(currentLinks).toHaveLength(1);
    await expect(currentLinks[0]).toHaveAccessibleName(
      "馬 キタサンブラック メモ4件"
    );
  },
});

/** タグ一覧ページを開いている状態。 */
export const TagsIndex = meta.story({
  args: {
    initialPath: "/tags",
    tags: manyTagsFixture,
  },
});

/** タグが未登録の初期状態。「最近のタグ」セクションは「まだありません」になる。 */
export const EmptyTags = meta.story({
  args: {
    initialPath: "/",
    tags: [],
  },
});
