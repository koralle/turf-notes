import { QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { createAppQueryClient } from "../../rpc/query-client";
import { Route as SignInRoute } from "./route";

type PasskeyResult =
  | { data: { token: string }; error: null }
  | { data: null; error: { code: string; status: number } };

const state = vi.hoisted(() => {
  let result: PasskeyResult = {
    data: { token: "t" },
    error: null,
  };

  return {
    get result() {
      return result;
    },
    set result(value: PasskeyResult) {
      result = value;
    },
  };
});

vi.mock("../../features/auth/auth-client", () => ({
  authClient: {
    signIn: {
      passkey: async (): Promise<PasskeyResult> => {
        await Promise.resolve();

        return state.result;
      },
    },
  },
}));

const SignInPage = SignInRoute.options.component ?? (() => null);

const renderSignIn = async () => {
  const rootRoute = createRootRoute();

  const signInRoute = createRoute({
    component: SignInPage,
    getParentRoute: () => rootRoute,
    path: "/sign-in",
  });

  const homeRoute = createRoute({
    component: () => <div>ホーム</div>,
    getParentRoute: () => rootRoute,
    path: "/",
  });

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/sign-in"] }),
    routeTree: rootRoute.addChildren([signInRoute, homeRoute]),
  });

  await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );

  return router;
};

describe("サインイン画面のパスキー", () => {
  test("パスキーでサインインできたらホームへ移動する", async () => {
    state.result = { data: { token: "t" }, error: null };

    const router = await renderSignIn();

    await userEvent.click(
      page.getByRole("button", { name: "パスキーでサインイン" })
    );

    await expect.element(page.getByText("ホーム")).toBeVisible();
    expect(router.state.location.pathname).toBe("/");
  });

  test("パスキーのダイアログを閉じただけなら画面に留まる", async () => {
    state.result = {
      data: null,
      error: { code: "ERROR_CEREMONY_ABORTED", status: 400 },
    };

    const router = await renderSignIn();

    await userEvent.click(
      page.getByRole("button", { name: "パスキーでサインイン" })
    );

    await expect.poll(() => router.state.location.pathname).toBe("/sign-in");
    await expect
      .element(page.getByRole("button", { name: "パスキーでサインイン" }))
      .toBeVisible();
  });
});
