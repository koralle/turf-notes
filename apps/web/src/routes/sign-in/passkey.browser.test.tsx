import { HttpResponse, http } from "msw";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { authClient } from "../../features/auth/auth-client";
import { renderApp } from "../../mocks/route.test-utils";
import { defaultUser } from "../../mocks/rpc";
import {
  passkeyRegistrationHandlers,
  passkeyRegistrationOptions,
  useVirtualAuthenticator,
} from "../../mocks/webauthn";

const authenticationOptions = (request: Request) => ({
  allowCredentials: [],
  challenge: "YXV0aGVudGljYXRl",
  rpId: new URL(request.url).hostname,
  timeout: 60_000,
  userVerification: "preferred",
});

const passkeyHandlers = () => [
  ...passkeyRegistrationHandlers((request) =>
    HttpResponse.json(passkeyRegistrationOptions(request))
  ),
  http.get("/api/auth/passkey/generate-authenticate-options", ({ request }) =>
    HttpResponse.json(authenticationOptions(request))
  ),
  http.post("/api/auth/passkey/verify-authentication", () =>
    HttpResponse.json({ session: { token: "mock-token" }, user: defaultUser })
  ),
];

describe("サインイン画面のパスキー", () => {
  test("パスキーでサインインできたらホームへ移動する", async () => {
    await useVirtualAuthenticator();
    network.use(...passkeyHandlers());

    await authClient.passkey.addPasskey();

    const router = await renderApp("/sign-in");

    await userEvent.click(
      page.getByRole("button", { name: "パスキーでサインイン" })
    );

    await expect.poll(() => router.state.location.pathname).toBe("/");
    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();
  });

  test("パスキーが見つからなければ理由を出す", async () => {
    network.use(
      http.get("/api/auth/passkey/generate-authenticate-options", () =>
        HttpResponse.json(
          { code: "PASSKEY_NOT_FOUND", message: "not found" },
          { status: 404 }
        )
      )
    );

    await renderApp("/sign-in");

    await userEvent.click(
      page.getByRole("button", { name: "パスキーでサインイン" })
    );

    await expect
      .element(page.getByText("このパスキーは登録されていません。"))
      .toBeVisible();
  });

  test("パスキーのダイアログを閉じただけなら画面に留まる", async () => {
    network.use(
      http.get("/api/auth/passkey/generate-authenticate-options", () =>
        HttpResponse.json(
          {
            code: "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",
            message: "cancelled",
          },
          { status: 400 }
        )
      )
    );

    const router = await renderApp("/sign-in");

    await userEvent.click(
      page.getByRole("button", { name: "パスキーでサインイン" })
    );

    await expect.poll(() => router.state.location.pathname).toBe("/sign-in");
    await expect
      .element(page.getByRole("button", { name: "パスキーでサインイン" }))
      .toBeVisible();
  });
});
