import { ORPCError } from "@orpc/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import type { TagKind, User } from "@turf-notes/domain";
import { tagId, userId } from "@turf-notes/domain";
import { network } from "virtual:msw";
import { afterEach, beforeEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MobileNav } from ".";
import { createTestRouter } from "../../mocks/router";
import { mockImpl, rpcMockHandler } from "../../mocks/rpc";
import { createAppQueryClient } from "../../rpc/query-client";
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
];

const navPaths = [
  "/",
  "/tags",
  "/tags/$tagId",
  "/settings",
  "/memos/new",
] as const;

const Stage = () => (
  <SearchProvider>
    <MobileNav />
    <main id="main-content" tabIndex={-1}>
      本文
    </main>
  </SearchProvider>
);

const renderNav = async (
  options: { path?: string; tags?: TagWithCount[] } = {}
) => {
  network.use(
    rpcMockHandler({
      me: mockImpl.me.handler(() => user),
      tags: {
        list: mockImpl.tags.list.handler(() => options.tags ?? tagsFixture),
      },
    })
  );

  const router = createTestRouter(Stage, navPaths, options.path ?? "/");

  await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );

  return router;
};

beforeEach(async () => {
  await page.viewport(390, 844);
});

afterEach(async () => {
  await page.viewport(1280, 720);
});

describe("MobileNav", () => {
  test("上部バーはメニュー・検索・新規メモを出し、768px 以上では隠れる", async () => {
    await renderNav();

    const menu = page.getByRole("button", { name: "メニュー" });
    const search = page.getByRole("button", { name: "検索" });
    const newMemo = page.getByRole("link", { name: "新規メモ" });
    const brand = page.getByRole("link", { name: "Turf Notes" });

    await expect.element(menu).toBeVisible();
    await expect.element(brand).toBeVisible();
    await expect.element(brand).toHaveAttribute("href", "/");
    await expect.element(search).toBeVisible();
    await expect.element(search).toHaveAttribute("aria-haspopup", "dialog");
    await expect.element(newMemo).toHaveAttribute("href", "/memos/new");
    await expect.element(menu).toHaveAttribute("aria-haspopup", "dialog");
    await expect.element(menu).toHaveAttribute("aria-expanded", "false");

    await page.viewport(768, 900);

    const header = document.querySelector("header");

    if (header === null) {
      throw new Error("上部バーが見つからない");
    }

    expect(getComputedStyle(header).display).toBe("none");
  });

  test("メニューでドロワーを開き、ナビ・最近のタグ・ユーザー行を出し、Esc でメニューへ戻す", async () => {
    await renderNav({ path: "/tags" });

    const menu = page.getByRole("button", { name: "メニュー" });

    await userEvent.click(menu);

    const drawer = page.getByRole("dialog", { name: "メニュー" });

    await expect.element(drawer).toBeVisible();
    const closeButton = page.getByRole("button", { name: "メニューを閉じる" });

    await expect.element(closeButton).toBeVisible();
    expect(
      drawer.element().getBoundingClientRect().right -
        closeButton.element().getBoundingClientRect().right
    ).toBeLessThan(24);
    await expect
      .element(page.getByRole("link", { name: "タグ 3件" }))
      .toHaveAttribute("aria-current", "page");
    await expect
      .element(page.getByRole("link", { name: "馬 キタサンブラック メモ4件" }))
      .toBeVisible();
    await expect.element(page.getByText("koralle")).toBeVisible();
    await expect.element(menu).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");

    await expect.element(drawer).not.toBeInTheDocument();
    await expect.element(menu).toHaveFocus();
    await expect.element(menu).toHaveAttribute("aria-expanded", "false");
  });

  test("閉じるボタンで閉じ、メニューボタンへフォーカスを戻す", async () => {
    await renderNav();

    const menu = page.getByRole("button", { name: "メニュー" });

    await userEvent.click(menu);
    await expect
      .element(page.getByRole("dialog", { name: "メニュー" }))
      .toBeVisible();

    await userEvent.click(
      page.getByRole("button", { name: "メニューを閉じる" })
    );

    await expect
      .element(page.getByRole("dialog", { name: "メニュー" }))
      .not.toBeInTheDocument();
    await expect.element(menu).toHaveFocus();
  });

  test("上部バーのブランドを押すとホームへ移動する", async () => {
    const router = await renderNav({ path: "/tags" });

    await userEvent.click(page.getByRole("link", { name: "Turf Notes" }));

    expect(router.state.location.pathname).toBe("/");
  });

  test("ドロワーのブランドを押すと閉じてホームへ移動する", async () => {
    const router = await renderNav({ path: "/tags" });

    await userEvent.click(page.getByRole("button", { name: "メニュー" }));

    const drawer = page.getByRole("dialog", { name: "メニュー" });
    await expect.element(drawer).toBeVisible();
    await userEvent.click(drawer.getByRole("link", { name: "Turf Notes" }));

    await expect.element(drawer).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");
  });

  test("リンクを押すとドロワーを閉じて移動する", async () => {
    const router = await renderNav();

    await userEvent.click(page.getByRole("button", { name: "メニュー" }));
    await expect
      .element(page.getByRole("dialog", { name: "メニュー" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("link", { name: "タグ 3件" }));

    await expect
      .element(page.getByRole("dialog", { name: "メニュー" }))
      .not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/tags");
    await expect.element(page.getByRole("main")).toHaveFocus();
  });

  test("現在地のリンクで閉じたときはメニューボタンへフォーカスを戻す", async () => {
    await renderNav({ path: "/tags" });

    const menu = page.getByRole("button", { name: "メニュー" });

    await userEvent.click(menu);
    await expect
      .element(page.getByRole("dialog", { name: "メニュー" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("link", { name: "タグ 3件" }));

    await expect
      .element(page.getByRole("dialog", { name: "メニュー" }))
      .not.toBeInTheDocument();
    await expect.element(menu).toHaveFocus();
  });

  test("ドロワーを開いたままサイドバー幅になると閉じて本文へフォーカスする", async () => {
    await renderNav();

    await userEvent.click(page.getByRole("button", { name: "メニュー" }));
    await expect
      .element(page.getByRole("dialog", { name: "メニュー" }))
      .toBeVisible();

    await page.viewport(768, 900);

    await expect
      .element(page.getByRole("dialog", { name: "メニュー" }))
      .not.toBeInTheDocument();
    await expect.element(page.getByRole("main")).toHaveFocus();
  });

  test("ヘッダーの検索から開き、閉じると検索ボタンへフォーカスを戻す", async () => {
    await renderNav();

    const searchTrigger = page.getByRole("button", { name: "検索" });

    await userEvent.click(searchTrigger);

    const search = page.getByRole("dialog", { name: "検索" });

    await expect.element(search).toBeVisible();
    await expect
      .element(page.getByRole("dialog", { name: "メニュー" }))
      .not.toBeInTheDocument();
    await userEvent.keyboard("{Escape}");

    await expect.element(search).not.toBeInTheDocument();
    await expect.element(searchTrigger).toHaveFocus();
  });

  test("タグ取得中は読み込み中の箱を出し、空のときはまだありませんと出す", async () => {
    const gate = Promise.withResolvers<undefined>();

    network.use(
      rpcMockHandler({
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(async () => {
            await gate.promise;

            return tagsFixture;
          }),
        },
      })
    );

    const router = createTestRouter(Stage, navPaths, "/");

    const screen = await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    );

    await userEvent.click(page.getByRole("button", { name: "メニュー" }));

    await expect
      .element(page.getByRole("dialog", { name: "メニュー" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("status"))
      .toHaveTextContent("タグを読み込み中…");
    await expect
      .element(page.getByRole("button", { name: "再試行" }))
      .not.toBeInTheDocument();

    gate.resolve(undefined);

    await expect
      .element(page.getByRole("link", { name: "馬 キタサンブラック メモ4件" }))
      .toBeVisible();

    await screen.unmount();

    await renderNav({ tags: [] });

    await userEvent.click(page.getByRole("button", { name: "メニュー" }));

    await expect.element(page.getByText("まだありません")).toBeVisible();
  });

  test("タグの取得に失敗してもドロワーは開き、再試行できる", async () => {
    network.use(
      rpcMockHandler({
        me: mockImpl.me.handler(() => user),
        tags: {
          list: mockImpl.tags.list.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    const router = createTestRouter(Stage, navPaths, "/");

    await render(
      <QueryClientProvider client={createAppQueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    );

    await userEvent.click(page.getByRole("button", { name: "メニュー" }));

    await expect
      .element(page.getByText(/タグを読み込めませんでした。/u))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "再試行" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "ホーム" }))
      .toBeVisible();
  });
});
