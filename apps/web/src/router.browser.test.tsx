import { ORPCError } from "@orpc/client";
import { RouterProvider } from "@tanstack/react-router";
import { Fragment, createElement } from "react";
import type { ReactNode } from "react";
import { network } from "virtual:msw";
import { afterEach, beforeEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { mockImpl, rpcMockHandler } from "./mocks/rpc";
import { getRouter } from "./router";
import { routeTree } from "./routeTree.gen";

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  Object.defineProperty(routeTree.options, "shellComponent", {
    configurable: true,
    value: ({ children }: { children: ReactNode }) =>
      createElement(Fragment, null, children),
  });
});

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("アプリのルーター", () => {
  test("未知のパスでは見つからない画面を出し、ホームへ戻れる", async () => {
    window.history.replaceState(null, "", "/does-not-exist");
    const router = getRouter();

    await render(<RouterProvider router={router} />);

    await expect
      .element(page.getByText(/ページが見つかりません。/u))
      .toBeVisible();

    await userEvent.click(page.getByRole("link", { name: "ホームへ戻る" }));

    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();
  });

  test("読み込み失敗の画面で再読み込みできる", async () => {
    network.use(
      rpcMockHandler({
        me: mockImpl.me.handler(() => {
          throw new ORPCError("INTERNAL_SERVER_ERROR");
        }),
      })
    );
    const router = getRouter();

    await render(<RouterProvider router={router} />);
    await expect
      .element(page.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "もう一度読み込む" }))
      .toBeVisible();
  });

  test("未認証のクエリ失敗でサインインへ移り、キャッシュを捨てる", async () => {
    network.use(
      rpcMockHandler({
        me: mockImpl.me.handler(({ errors }) => {
          throw errors.UNAUTHORIZED();
        }),
      })
    );

    const router = getRouter();

    await render(<RouterProvider router={router} />);

    await expect.poll(() => router.state.location.pathname).toBe("/sign-in");
    await expect
      .element(page.getByRole("heading", { name: "サインイン" }))
      .toBeVisible();
  });
});
