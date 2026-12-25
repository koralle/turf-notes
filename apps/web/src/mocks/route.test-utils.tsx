import type { QueryClient } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { Fragment, createElement } from "react";
import type { ReactNode } from "react";
import { onTestFinished } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { getRouter } from "../router";
import { routeTree } from "../routeTree.gen";

/** テストの器に `<html>` は入れられないので、`__root` の shell だけ外して中身を描く。 */
const TestShell = ({ children }: { children: ReactNode }) =>
  createElement(Fragment, null, children);

const queryClientOf = (router: ReturnType<typeof getRouter>): QueryClient => {
  const queryClient = router.options.context?.queryClient;

  if (queryClient === undefined) {
    throw new Error("ルーターに QueryClient がありません");
  }

  return queryClient;
};

/**
 * 実際の routeTree と同じ router で画面を描く。
 * URL・route の組み立てをテスト側で真似ないため、path だけ変えて getRouter を使う。
 */
export const renderApp = async (
  initialPath = "/",
  beforeRender?: (queryClient: QueryClient) => void
) => {
  window.history.replaceState(null, "", initialPath);

  const shellDescriptor = Object.getOwnPropertyDescriptor(
    routeTree.options,
    "shellComponent"
  );

  Object.defineProperty(routeTree.options, "shellComponent", {
    configurable: true,
    value: TestShell,
  });

  onTestFinished(() => {
    if (shellDescriptor === undefined) {
      Reflect.deleteProperty(routeTree.options, "shellComponent");
    } else {
      Object.defineProperty(
        routeTree.options,
        "shellComponent",
        shellDescriptor
      );
    }

    window.history.replaceState(null, "", "/");
  });

  const router = getRouter();

  onTestFinished(() => {
    router.history.destroy();
  });

  beforeRender?.(queryClientOf(router));

  await render(<RouterProvider router={router} />);

  return router;
};
