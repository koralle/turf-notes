import { HttpResponse } from "msw";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { passkeysQuery } from "../../../features/auth/queries";
import { defaultPasskey, passkeyListHandler } from "../../../mocks/handlers";
import { renderApp } from "../../../mocks/route.test-utils";
import {
  passkeyRegistrationHandlers,
  passkeyRegistrationOptions,
  useVirtualAuthenticator,
} from "../../../mocks/webauthn";

describe("設定画面のパスキー登録", () => {
  test("名前を付けて追加でき、送信中はボタンを押せない", async () => {
    await useVirtualAuthenticator();

    const passkeys = [{ ...defaultPasskey }];
    const requested = Promise.withResolvers<Request>();
    const gate = Promise.withResolvers<undefined>();

    network.use(
      ...passkeyRegistrationHandlers(
        async (request) => {
          requested.resolve(request);
          await gate.promise;

          return HttpResponse.json(passkeyRegistrationOptions(request));
        },
        () => {
          passkeys.push({
            ...defaultPasskey,
            id: "passkey-2",
            name: "新しいパスキー",
          });
        }
      ),
      passkeyListHandler(passkeys)
    );

    await renderApp("/settings");

    const field = page.getByLabelText("パスキーに付ける名前");
    const button = page.getByRole("button", { name: "パスキーを追加" });

    await userEvent.fill(field, " 新しいパスキー ");
    await userEvent.click(button);

    const request = await requested.promise;
    expect(new URL(request.url).searchParams.get("name")).toBe(
      "新しいパスキー"
    );
    await expect.element(button).toBeDisabled();

    gate.resolve(undefined);
    await expect.element(field).toHaveValue("");
    await expect.element(button).toBeEnabled();
    await expect.element(page.getByText("MacBook")).toBeVisible();
    await expect.element(page.getByText("新しいパスキー")).toBeVisible();
  });

  test("登録日が Date でも日本時間で表示する", async () => {
    await renderApp("/settings", (queryClient) => {
      queryClient.setQueryData(passkeysQuery.queryKey, {
        data: [
          {
            aaguid: defaultPasskey.aaguid,
            backedUp: defaultPasskey.backedUp,
            counter: defaultPasskey.counter,
            createdAt: new Date("2026-10-01T09:00:00+09:00"),
            credentialID: defaultPasskey.credentialID,
            deviceType: "multiDevice",
            id: defaultPasskey.id,
            name: defaultPasskey.name,
            publicKey: defaultPasskey.publicKey,
            transports: "internal",
            userId: defaultPasskey.userId,
          },
        ],
        error: null,
      });
    });

    await expect.element(page.getByText(/2026\/10\/1/u)).toBeVisible();
  });

  test("名前を付けずに追加できる", async () => {
    await useVirtualAuthenticator();

    const passkeys = [{ ...defaultPasskey }];
    const requested = Promise.withResolvers<Request>();

    network.use(
      ...passkeyRegistrationHandlers((request) => {
        requested.resolve(request);

        return HttpResponse.json(passkeyRegistrationOptions(request));
      }),
      passkeyListHandler(passkeys)
    );

    await renderApp("/settings");

    const field = page.getByLabelText("パスキーに付ける名前");
    const button = page.getByRole("button", { name: "パスキーを追加" });

    await userEvent.click(button);

    const request = await requested.promise;
    expect(new URL(request.url).searchParams.has("name")).toBe(false);
    await expect.element(field).toHaveValue("");
    await expect.element(button).toBeEnabled();
    await expect.element(page.getByText("MacBook")).toBeVisible();
  });
});
