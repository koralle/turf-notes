import { ORPCError } from "@orpc/client";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { HttpResponse, http } from "msw";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { mockImpl, rpcMockHandler } from "../../mocks/rpc";
import { createAppQueryClient } from "../../rpc/query-client";
import { Route as SignInRoute } from "./route";

const passwordEnabledMethods = () =>
  rpcMockHandler({
    auth: {
      methods: mockImpl.auth.methods.handler(() => ({
        hasPasskey: false,
        passwordSignInEnabled: true,
      })),
    },
  });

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

const submitPassword = async () => {
  await userEvent.type(page.getByLabelText("メールアドレス"), "me@example.com");
  await userEvent.type(page.getByLabelText("パスワード"), "password123");
  await userEvent.click(
    page.getByRole("button", { name: "パスワードでサインイン" })
  );
};

describe("サインイン画面", () => {
  test("認証方法が取れなくてもパスワード欄を既定で出して落ちない", async () => {
    network.use(
      rpcMockHandler({
        auth: {
          methods: mockImpl.auth.methods.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await renderSignIn();

    await expect.element(page.getByText(/パスキーが未登録です/u)).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "パスワードでサインイン" }))
      .toBeVisible();
  });

  test("パスワードでサインインできたらホームへ移動する", async () => {
    network.use(passwordEnabledMethods());

    const router = await renderSignIn();

    await submitPassword();

    await expect.element(page.getByText("ホーム")).toBeVisible();
    expect(router.state.location.pathname).toBe("/");
  });

  test("401 のときはメールアドレスかパスワードの誤りとして出す", async () => {
    network.use(
      passwordEnabledMethods(),
      http.post("/api/auth/sign-in/email", () =>
        HttpResponse.json(
          { code: "INVALID_EMAIL_OR_PASSWORD", message: "Invalid credentials" },
          { status: 401 }
        )
      )
    );

    const router = await renderSignIn();

    await submitPassword();

    await expect
      .element(page.getByText("メールアドレスかパスワードが違います"))
      .toBeVisible();
    expect(router.state.location.pathname).toBe("/sign-in");
  });

  test("通信が失敗したら接続の確認を促す", async () => {
    network.use(
      passwordEnabledMethods(),
      http.post("/api/auth/sign-in/email", () => HttpResponse.error())
    );

    await renderSignIn();

    await submitPassword();

    await expect
      .element(
        page.getByText(
          "接続できませんでした。ネットワークを確認してもう一度お試しください。"
        )
      )
      .toBeVisible();
  });
});
