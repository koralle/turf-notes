import { QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { userId } from "@turf-notes/domain";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { AppShell } from ".";
import { meQuery, tagsQuery } from "../../rpc/queries";
import { createAppQueryClient } from "../../rpc/query-client";

const renderShell = async (initialPath = "/") => {
  const rootRoute = createRootRoute({
    component: () => (
      <AppShell>
        <Outlet />
      </AppShell>
    ),
  });

  const indexRoute = createRoute({
    component: () => (
      <div>
        ホーム
        <Link to="/settings">設定へ</Link>
      </div>
    ),
    getParentRoute: () => rootRoute,
    path: "/",
  });

  const settingsRoute = createRoute({
    component: () => <div>設定画面</div>,
    getParentRoute: () => rootRoute,
    path: "/settings",
  });

  const tagsRoute = createRoute({
    component: () => <div>タグ画面</div>,
    getParentRoute: () => rootRoute,
    path: "/tags",
  });

  const newMemoRoute = createRoute({
    component: () => <div>新規メモ画面</div>,
    getParentRoute: () => rootRoute,
    path: "/memos/new",
  });

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    routeTree: rootRoute.addChildren([
      indexRoute,
      settingsRoute,
      tagsRoute,
      newMemoRoute,
    ]),
  });

  const queryClient = createAppQueryClient();
  queryClient.setQueryData(meQuery.queryKey, {
    email: "turf@example.com",
    id: userId("user-1"),
    name: "Turf User",
  });
  queryClient.setQueryData(tagsQuery.queryKey, []);

  await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );

  return router;
};

describe("AppShell", () => {
  test("スキップリンクで本文へフォーカスし、遷移後も本文へフォーカスする", async () => {
    const router = await renderShell();

    const main = page.getByRole("main").element();
    expect(document.activeElement).not.toBe(main);

    await userEvent.tab();
    await expect
      .element(page.getByRole("link", { name: "メインコンテンツへスキップ" }))
      .toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(main);

    await userEvent.click(page.getByRole("link", { name: "設定へ" }));
    await expect.element(page.getByText("設定画面")).toBeVisible();
    expect(router.state.location.pathname).toBe("/settings");

    await router.navigate({ to: "/" });
    await expect
      .element(page.getByRole("link", { name: "設定へ" }))
      .toBeVisible();
    expect(document.activeElement).toBe(page.getByRole("main").element());
  });
});
