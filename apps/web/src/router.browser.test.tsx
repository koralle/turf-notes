import { ORPCError } from "@orpc/client";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "./mocks/route.test-utils";
import { mockImpl, rpcMockHandler } from "./mocks/rpc";

describe("アプリのルーター", () => {
  test("未知のパスでは見つからない画面を出し、ホームへ戻れる", async () => {
    await renderApp("/does-not-exist");

    await expect
      .element(page.getByText(/ページが見つかりません。/u))
      .toBeVisible();

    await userEvent.click(page.getByRole("link", { name: "ホームへ戻る" }));

    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();
  });

  test("読み込み失敗の画面に再読み込みの導線を出す", async () => {
    network.use(
      rpcMockHandler({
        me: mockImpl.me.handler(() => {
          throw new ORPCError("INTERNAL_SERVER_ERROR");
        }),
      })
    );

    await renderApp("/");

    await expect
      .element(page.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "もう一度読み込む" }))
      .toBeVisible();
  });

  test("未認証のクエリ失敗でサインインへ移る", async () => {
    network.use(
      rpcMockHandler({
        me: mockImpl.me.handler(({ errors }) => {
          throw errors.UNAUTHORIZED();
        }),
      })
    );

    const router = await renderApp("/");

    await expect.poll(() => router.state.location.pathname).toBe("/sign-in");
    await expect
      .element(page.getByRole("heading", { name: "サインイン" }))
      .toBeVisible();
  });
});
