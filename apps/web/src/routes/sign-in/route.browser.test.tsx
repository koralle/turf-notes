import { ORPCError } from "@orpc/client";
import { HttpResponse, http } from "msw";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../mocks/route.test-utils";
import { mockImpl, rpcMockHandler } from "../../mocks/rpc";
import "./route";

const authMethods = (hasPasskey: boolean, passwordSignInEnabled: boolean) =>
  rpcMockHandler({
    auth: {
      methods: mockImpl.auth.methods.handler(() => ({
        hasPasskey,
        passwordSignInEnabled,
      })),
    },
  });

const passwordEnabledMethods = () => authMethods(false, true);

const submitPassword = async () => {
  await userEvent.type(page.getByLabelText("ユーザー名"), "koralle");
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

    await renderApp("/sign-in");

    await expect.element(page.getByText(/パスキーが未登録です/u)).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "パスワードでサインイン" }))
      .toBeVisible();
  });

  test("パスワードでサインインできたらホームへ移動する", async () => {
    network.use(passwordEnabledMethods());

    const router = await renderApp("/sign-in");

    await submitPassword();

    await expect.poll(() => router.state.location.pathname).toBe("/");
    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();
  });

  test("401 のときはユーザー名かパスワードの誤りとして出す", async () => {
    network.use(
      passwordEnabledMethods(),
      http.post("/api/auth/sign-in/username", () =>
        HttpResponse.json(
          {
            code: "INVALID_USERNAME_OR_PASSWORD",
            message: "Invalid credentials",
          },
          { status: 401 }
        )
      )
    );

    const router = await renderApp("/sign-in");

    await submitPassword();

    await expect
      .element(page.getByText("ユーザー名かパスワードが違います"))
      .toBeVisible();
    expect(router.state.location.pathname).toBe("/sign-in");
  });

  test("通信が失敗したら接続の確認を促す", async () => {
    network.use(
      passwordEnabledMethods(),
      http.post("/api/auth/sign-in/username", () => HttpResponse.error())
    );

    await renderApp("/sign-in");

    await submitPassword();

    await expect
      .element(
        page.getByText(
          "接続できませんでした。ネットワークを確認してもう一度お試しください。"
        )
      )
      .toBeVisible();
  });

  test("サーバーエラーならサインインに失敗したと出す", async () => {
    network.use(
      passwordEnabledMethods(),
      http.post("/api/auth/sign-in/username", () =>
        HttpResponse.json({ message: "Internal Server Error" }, { status: 500 })
      )
    );

    await renderApp("/sign-in");

    await submitPassword();

    await expect
      .element(
        page.getByText("サインインに失敗しました。もう一度お試しください。")
      )
      .toBeVisible();
  });

  test("登録済みのパスキーから、その他の方法でパスワード欄を開閉できる", async () => {
    network.use(authMethods(true, true));

    await renderApp("/sign-in");

    const toggle = page.getByRole("button", {
      name: "その他の方法でログインする",
    });

    await expect.element(toggle).toHaveAttribute("aria-expanded", "false");
    await expect
      .element(page.getByLabelText("ユーザー名"))
      .not.toBeInTheDocument();

    await userEvent.click(toggle);

    await expect.element(toggle).toHaveAttribute("aria-expanded", "true");
    await expect.element(page.getByLabelText("ユーザー名")).toBeVisible();
    await expect
      .element(
        page.getByText("パスワードでサインイン", { exact: true }).first()
      )
      .toBeVisible();

    await userEvent.click(toggle);

    await expect.element(toggle).toHaveAttribute("aria-expanded", "false");
    await expect
      .element(page.getByLabelText("ユーザー名"))
      .not.toBeInTheDocument();
  });

  test("パスキーはあるがパスワードが無効なら、復旧手順を出す", async () => {
    network.use(authMethods(true, false));

    await renderApp("/sign-in");

    await expect
      .element(page.getByRole("button", { name: "パスキーでサインイン" }))
      .toBeVisible();
    await expect.element(page.getByText(/サーバー上で/u)).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "その他の方法でログインする" }))
      .not.toBeInTheDocument();
  });

  test("パスキーもパスワードも無ければ、復旧手順だけ出す", async () => {
    network.use(authMethods(false, false));

    await renderApp("/sign-in");

    await expect
      .element(
        page.getByText("パスキーが未登録で、パスワードサインインも無効です。")
      )
      .toBeVisible();
    await expect.element(page.getByText(/サーバー上で/u)).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "パスワードでサインイン" }))
      .not.toBeInTheDocument();
  });
});
