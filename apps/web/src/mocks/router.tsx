import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import type { RouteComponent } from "@tanstack/react-router";

/**
 * リンクの行き先だけを登録した最小の router。描画は対象のコンポーネント1つが担う。
 * ブラウザのテストとストーリーで同じ組み立てを使う（経路の増減を1か所で済ませる）。
 */
export const createTestRouter = (
  component: RouteComponent,
  paths: readonly string[],
  initialPath = "/"
) => {
  const root = createRootRoute({ component });

  return createRouter({
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    routeTree: root.addChildren(
      paths.map((path) => createRoute({ getParentRoute: () => root, path }))
    ),
  });
};
