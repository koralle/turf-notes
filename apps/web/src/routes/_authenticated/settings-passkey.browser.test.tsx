import { QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { defaultPasskey } from "../../mocks/handlers";
import { createAppQueryClient } from "../../rpc/query-client";
import { Route as SettingsRoute } from "./settings";

type TestPasskey = Omit<typeof defaultPasskey, "createdAt"> & {
  createdAt: Date | string;
};

const passkey: TestPasskey = {
  ...defaultPasskey,
  createdAt: new Date("2026-10-01T09:00:00+09:00"),
};

const state = vi.hoisted(() => {
  const addArguments: { name?: string }[] = [];
  const passkeys: TestPasskey[] = [];
  let gate: ReturnType<typeof Promise.withResolvers<undefined>> | null = null;
  let addError: { code: string } | null | undefined;
  let addCalled = Promise.withResolvers<undefined>();

  return {
    addArguments,
    get addCalled() {
      return addCalled;
    },
    set addCalled(value: ReturnType<typeof Promise.withResolvers<undefined>>) {
      addCalled = value;
    },
    get addError() {
      return addError;
    },
    set addError(value: { code: string } | null | undefined) {
      addError = value;
    },
    get gate() {
      return gate;
    },
    set gate(
      value: ReturnType<typeof Promise.withResolvers<undefined>> | null
    ) {
      gate = value;
    },
    passkeys,
  };
});

vi.mock("../../features/auth/auth-client", () => ({
  authClient: {
    passkey: {
      addPasskey: async (input?: { name?: string }) => {
        state.addArguments.push(input ?? {});
        state.addCalled.resolve(undefined);

        if (state.gate !== null) {
          await state.gate.promise;
        }

        return { data: { id: "new" }, error: state.addError };
      },
      deletePasskey: () => ({ data: { status: true }, error: null }),
      listUserPasskeys: () => ({ data: state.passkeys, error: null }),
      updatePasskey: () => ({ data: { passkey }, error: null }),
    },
    signOut: () => ({ data: {}, error: null }),
  },
}));

const SettingsPage = SettingsRoute.options.component ?? (() => null);

const renderSettings = async () => {
  const rootRoute = createRootRoute({ component: SettingsPage });

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/"] }),
    routeTree: rootRoute,
  });

  await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};

describe("設定画面のパスキー登録", () => {
  test("名前を付けて追加でき、送信中はボタンを押せない", async () => {
    state.addArguments.length = 0;
    state.addCalled = Promise.withResolvers();
    state.addError = undefined;
    state.gate = Promise.withResolvers();
    state.passkeys.length = 0;
    state.passkeys.push(passkey);

    await renderSettings();

    await expect.element(page.getByText("MacBook")).toBeVisible();

    const field = page.getByLabelText("パスキーに付ける名前");
    const button = page.getByRole("button", { name: "パスキーを追加" });

    await userEvent.fill(field, " 新しいパスキー ");
    await userEvent.click(button);

    expect(state.addArguments).toStrictEqual([{ name: "新しいパスキー" }]);
    await expect.element(button).toBeDisabled();

    state.gate.resolve(undefined);
    await expect.element(field).toHaveValue("");
    await expect.element(button).toBeEnabled();
  });

  test("登録日が Date でも日本時間で表示する", async () => {
    state.addArguments.length = 0;
    state.addCalled = Promise.withResolvers();
    state.addError = undefined;
    state.gate = null;
    state.passkeys.length = 0;
    state.passkeys.push(passkey);

    await renderSettings();

    await expect.element(page.getByText(/2026\/10\/1/u)).toBeVisible();
  });

  test("名前を付けずに追加でき、名前の無い結果のときも落ちない", async () => {
    state.addArguments.length = 0;
    state.addCalled = Promise.withResolvers();
    state.addError = null;
    state.gate = null;
    state.passkeys.length = 0;
    state.passkeys.push(passkey);

    await renderSettings();

    await userEvent.click(page.getByRole("button", { name: "パスキーを追加" }));
    await state.addCalled.promise;

    expect(state.addArguments).toStrictEqual([{}]);
  });
});
