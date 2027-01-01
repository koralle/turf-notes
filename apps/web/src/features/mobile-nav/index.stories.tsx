import { ORPCError } from "@orpc/client";
import { RouterProvider } from "@tanstack/react-router";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import type { TagKind, User } from "@turf-notes/domain";
import { tagId, userId } from "@turf-notes/domain";
import { delay } from "msw";
import { expect, screen, waitFor } from "storybook/test";
import { css } from "styled-system/css";

import { MobileNav } from ".";
import preview from "../../../.storybook/preview";
import { mswHandlers } from "../../mocks/browser";
import { createTestRouter } from "../../mocks/router";
import { mockImpl, rpcMockHandler } from "../../mocks/rpc";
import { SearchProvider } from "../search";

const user: User = {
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

const stage = css({
  bg: "bgPage",
  display: "flex",
  flexDirection: "column",
  h: "viewport",
});

const content = css({ flex: 1, overflow: "auto", p: "xl" });

const pageTitle = css({
  fontSize: "display",
  m: 0,
  mb: "sm",
  textStyle: "heading",
});

const note = css({ color: "textSecondary", fontSize: "ui" });

const MobileNavPreview = () => (
  <SearchProvider>
    <div className={stage}>
      <MobileNav />
      <main className={content}>
        <h1 className={pageTitle}>メモ</h1>
        <p className={note}>タイムライン表示領域</p>
      </main>
    </div>
  </SearchProvider>
);

const navPaths = [
  "/",
  "/tags",
  "/tags/$tagId",
  "/settings",
  "/memos/new",
] as const;

const renderNav = () => (
  <RouterProvider router={createTestRouter(MobileNavPreview, navPaths, "/")} />
);

const onMobile = () => !window.matchMedia("(min-width: 768px)").matches;

const defaults = () =>
  rpcMockHandler({
    me: mockImpl.me.handler(() => user),
    tags: { list: mockImpl.tags.list.handler(() => tagsFixture) },
  });

const meta = preview.meta({
  component: MobileNav,
  // 上部バーは 768px 未満のときだけ出る。プレビューもスマホ幅にする。
  globals: { viewport: { value: "375-812" } },
  render: renderNav,
});

/** 閉じた状態。上部バーは左のメニューと、右の検索・新規メモ。 */
export const Closed = meta.story({
  loaders: [mswHandlers(defaults())],
  play: async ({ canvas }) => {
    if (!onMobile()) {
      return;
    }

    await expect(
      canvas.getByRole("button", { name: "メニュー" })
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "検索" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "検索" })).toHaveAttribute(
      "aria-haspopup",
      "dialog"
    );
    await expect(
      canvas.getByRole("link", { name: "新規メモ" })
    ).toHaveAttribute("href", "/memos/new");
    await expect(
      canvas.queryByRole("dialog", { name: "メニュー" })
    ).not.toBeInTheDocument();
  },
});

/** ドロワーを開いた状態。ブランド・閉じる・ナビ・最近のタグ・ユーザー行。 */
export const Open = meta.story({
  loaders: [mswHandlers(defaults())],
  play: async ({ canvas, userEvent }) => {
    if (!onMobile()) {
      return;
    }

    await userEvent.click(canvas.getByRole("button", { name: "メニュー" }));

    const drawer = await screen.findByRole("dialog", { name: "メニュー" });

    await expect(drawer).toBeVisible();
    await expect(
      screen.getByRole("button", { name: "メニューを閉じる" })
    ).toBeVisible();
    await expect(screen.getByRole("link", { name: "ホーム" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    await expect(
      await screen.findByRole("link", { name: "タグ 16件" })
    ).toHaveAttribute("href", "/tags");
    await expect(await screen.findByText("キタサンブラック")).toBeVisible();
    await expect(await screen.findByText("koralle")).toBeVisible();
  },
});

/** タグの初回取得が終わらない状態。読み込み中の箱を出す。 */
export const Loading = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(async () => {
            await delay("infinite");

            return tagsFixture;
          }),
        },
      })
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    if (!onMobile()) {
      return;
    }

    await userEvent.click(canvas.getByRole("button", { name: "メニュー" }));

    await screen.findByRole("dialog", { name: "メニュー" });
    await expect(await screen.findByRole("status")).toHaveTextContent(
      "タグを読み込み中…"
    );
    await expect(
      screen.queryByRole("button", { name: "再試行" })
    ).not.toBeInTheDocument();
  },
});

/** タグが1つも無い状態。件数は出ず「最近のタグ」はまだありません。 */
export const Empty = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        me: mockImpl.me.handler(() => user),
        tags: { list: mockImpl.tags.list.handler(() => []) },
      })
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    if (!onMobile()) {
      return;
    }

    await userEvent.click(canvas.getByRole("button", { name: "メニュー" }));

    await screen.findByRole("dialog", { name: "メニュー" });
    await expect(await screen.findByText("まだありません")).toBeVisible();
    await expect(
      screen.getByRole("link", { name: "タグ" })
    ).not.toHaveTextContent("16");
  },
});

/** タグの取得に失敗した状態。再試行を出し、空の一覧と見分けられる。 */
export const ErrorState = meta.story({
  name: "Error",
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
    if (!onMobile()) {
      return;
    }

    await userEvent.click(canvas.getByRole("button", { name: "メニュー" }));

    await screen.findByRole("dialog", { name: "メニュー" });
    await expect(
      await screen.findByText(/タグを読み込めませんでした。/u)
    ).toBeVisible();
    await expect(screen.getByRole("button", { name: "再試行" })).toBeVisible();
  },
});

/** ヘッダーの検索を押すと検索を開き、閉じると検索ボタンへフォーカスを戻す。 */
export const HeaderSearch = meta.story({
  loaders: [mswHandlers(defaults())],
  play: async ({ canvas, userEvent }) => {
    if (!onMobile()) {
      return;
    }

    const searchButton = canvas.getByRole("button", { name: "検索" });

    await userEvent.click(searchButton);
    await screen.findByRole("dialog", { name: "検索" });
    await userEvent.keyboard("{Escape}");

    await waitFor(() => {
      if (screen.queryByRole("dialog", { name: "検索" }) !== null) {
        throw new Error("検索が閉じていません");
      }
    });
    await expect(searchButton).toHaveFocus();
  },
});
