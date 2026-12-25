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
import type { AnyRoute } from "@tanstack/react-router";
import { render } from "vitest-browser-react";

import { createAppQueryClient } from "../rpc/query-client";

/** ファイルルートを、実際の routeTree と同じ id / path で最小ルーターの子にする。 */
export const attachFileRoute = <T extends AnyRoute>(
  route: T,
  parent: AnyRoute,
  options: { id: string; path: string }
): T => {
  // 生成された routeTree と同じく、ルートファイルの id / path / 親を実行時に差し替える。
  Object.assign(route.options, {
    getParentRoute: () => parent,
    id: options.id,
    path: options.path,
  });

  return route;
};

/** `_authenticated` の下だけを載せた最小ルーターで画面を描く。 */
export const renderAuthenticatedRoutes = async (
  buildRoutes: (parent: AnyRoute) => AnyRoute[],
  options: {
    initialEntries?: string[] | undefined;
    initialIndex?: number | undefined;
    queryClient?: QueryClient | undefined;
  } = {}
) => {
  const queryClient = options.queryClient ?? createAppQueryClient();
  const initialEntries = options.initialEntries ?? ["/"];

  const history =
    options.initialIndex === undefined
      ? createMemoryHistory({ initialEntries })
      : createMemoryHistory({
          initialEntries,
          initialIndex: options.initialIndex,
        });

  const rootRoute = createRootRouteWithContext<{
    queryClient: QueryClient;
  }>()();

  const authenticatedRoute = createRoute({
    component: () => <Outlet />,
    getParentRoute: () => rootRoute,
    id: "/_authenticated",
  });

  const router = createRouter({
    context: { queryClient },
    history,
    routeTree: rootRoute.addChildren([
      authenticatedRoute.addChildren(buildRoutes(authenticatedRoute)),
    ]),
  });

  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );

  return { ...screen, queryClient, router };
};
