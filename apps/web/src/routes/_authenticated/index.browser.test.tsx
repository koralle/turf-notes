import { ORPCError } from "@orpc/client";
import { QueryClientProvider } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import {
  attachFileRoute,
  renderAuthenticatedRoutes,
} from "../../mocks/route.test-utils";
import { defaultMemos, mockImpl, rpcMockHandler } from "../../mocks/rpc";
import { createAppQueryClient } from "../../rpc/query-client";
import { Route as HomeRoute } from "./index";
import { Route as AuthenticatedRoute } from "./route";

const renderHome = async (initialPath = "/") =>
  await renderAuthenticatedRoutes(
    (parent) => [attachFileRoute(HomeRoute, parent, { id: "/", path: "/" })],
    { initialEntries: [initialPath] }
  );

describe("HomePage の検索", () => {
  test("URL の検索語を入力欄へ反映し、クリアすると空検索へ戻す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) =>
            input.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: defaultMemos, nextCursor: "page-2" }
          ),
        },
      })
    );

    const { router } = await renderHome();

    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();

    await router.navigate({ search: { q: "展開" }, to: "/" });

    await expect.element(page.getByLabelText("メモを検索")).toHaveValue("展開");
    await expect
      .element(page.getByText(/「展開」の結果 2件以上を表示中/u))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "検索をクリア" }));

    await expect.element(page.getByLabelText("メモを検索")).toHaveValue("");
  });

  test("URL から検索語が消えたら入力欄も空にする", async () => {
    const { router } = await renderHome();

    await userEvent.type(page.getByLabelText("メモを検索"), "ソダシ");
    await expect.poll(() => router.state.status).toBe("idle");
    await expect
      .poll(() => router.state.resolvedLocation?.searchStr)
      .toContain("q=");

    await router.navigate({ replace: true, search: {}, to: "/" });

    await expect.element(page.getByLabelText("メモを検索")).toHaveValue("");
  });

  test("検索結果が最後まであれば件数を表示する", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input }) =>
            input.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: defaultMemos, nextCursor: null }
          ),
        },
      })
    );

    await renderHome();

    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();

    await userEvent.type(page.getByLabelText("メモを検索"), "ソダシ");

    await expect
      .element(page.getByText(/「ソダシ」の結果 2件$/u))
      .toBeVisible();
    await expect
      .element(page.getByText("「ソダシ」の検索結果 2件"))
      .toBeInTheDocument();
  });
});

describe("認証付きルート", () => {
  test("セッション確認が未認証以外で失敗したら、サインインへ飛ばさずエラー画面を出す", async () => {
    network.use(
      rpcMockHandler({
        me: mockImpl.me.handler(() => {
          throw new ORPCError("INTERNAL_SERVER_ERROR");
        }),
      })
    );

    const queryClient = createAppQueryClient();

    const rootRoute = createRootRouteWithContext<{
      queryClient: QueryClient;
    }>()();

    const authenticatedRoute = createRoute({
      component: () => <Outlet />,
      getParentRoute: () => rootRoute,
      id: "/_authenticated",
    });

    Object.assign(authenticatedRoute.options, {
      beforeLoad: AuthenticatedRoute.options.beforeLoad,
    });

    const indexRoute = createRoute({
      component: () => <div>ホーム</div>,
      getParentRoute: () => authenticatedRoute,
      path: "/",
    });

    const router = createRouter({
      context: { queryClient },
      history: createMemoryHistory({ initialEntries: ["/"] }),
      routeTree: rootRoute.addChildren([
        authenticatedRoute.addChildren([indexRoute]),
      ]),
    });

    await render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    );

    await expect.element(page.getByText("Something went wrong!")).toBeVisible();
    expect(router.state.location.pathname).toBe("/");
    await expect
      .element(page.getByRole("heading", { name: "サインイン" }))
      .not.toBeInTheDocument();
  });
});
