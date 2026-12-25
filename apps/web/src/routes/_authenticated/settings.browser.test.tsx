import { ORPCError } from "@orpc/client";
import { QueryClientProvider } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { HttpResponse, http } from "msw";
import * as v from "valibot";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { defaultPasskey, passkeyListHandler } from "../../mocks/handlers";
import { defaultUser, mockImpl, rpcMockHandler } from "../../mocks/rpc";
import { createAppQueryClient } from "../../rpc/query-client";
import { Route as SettingsRoute } from "./settings";

const updatePasskeySchema = v.object({
  id: v.string(),
  name: v.string(),
});

const deletePasskeySchema = v.object({ id: v.string() });

const passwordMethods = (passwordSignInEnabled: boolean) =>
  rpcMockHandler({
    auth: {
      methods: mockImpl.auth.methods.handler(() => ({
        hasPasskey: true,
        passwordSignInEnabled,
      })),
    },
  });

const passkeyDeleteButton = () =>
  page.getByRole("main").getByRole("button", { name: "削除" });

const confirmDeleteButton = () =>
  page.getByRole("alertdialog").getByRole("button", { name: "削除" });

const SettingsPage = SettingsRoute.options.component ?? (() => null);

const renderSettingsPage = async (options: { withLoader?: boolean } = {}) => {
  const queryClient = createAppQueryClient();

  const rootRoute = createRootRouteWithContext<{
    queryClient: QueryClient;
  }>()();

  const settingsRoute = createRoute({
    component: () => (
      <main>
        <SettingsPage />
      </main>
    ),
    getParentRoute: () => rootRoute,
    path: "/",
  });

  if (options.withLoader === true) {
    Object.assign(settingsRoute.options, {
      loader: SettingsRoute.options.loader,
    });
  }

  const signInRoute = createRoute({
    component: () => <div>サインイン</div>,
    getParentRoute: () => rootRoute,
    path: "/sign-in",
  });

  const router = createRouter({
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: ["/"] }),
    routeTree: rootRoute.addChildren([settingsRoute, signInRoute]),
  });

  await render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );

  return router;
};

afterEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("設定画面", () => {
  test("取得前の既定値でも設定画面を描ける", async () => {
    await renderSettingsPage();

    await expect
      .element(page.getByRole("heading", { name: "設定" }))
      .toBeVisible();
  });

  test("サインアウトするとサインイン画面へ移動する", async () => {
    let signOutCalls = 0;

    network.use(
      http.post("/api/auth/sign-out", () => {
        signOutCalls += 1;

        return HttpResponse.json({ success: true });
      })
    );

    const router = await renderSettingsPage();

    await userEvent.click(page.getByRole("button", { name: "サインアウト" }));

    await expect.poll(() => router.state.location.pathname).toBe("/sign-in");
    expect(signOutCalls).toBe(1);
  });

  test("パスキーの日付は不正値なら空にして、正常値は日本時間で出す", async () => {
    network.use(
      passkeyListHandler(() => [
        {
          ...defaultPasskey,
          backedUp: false,
          createdAt: "not-a-date",
          id: "passkey-invalid",
          name: "古い端末",
        },
        {
          ...defaultPasskey,
          createdAt: "2026-10-01T09:00:00+09:00",
          id: "passkey-date",
          name: null,
        },
      ])
    );

    await renderSettingsPage();

    await expect.element(page.getByText("古い端末")).toBeVisible();
    await expect.element(page.getByText(/2026\/10\/1/u)).toBeVisible();
  });

  test("名前を変更し、失敗したら入力し直すとエラーを消す", async () => {
    let currentName = "MacBook";
    let calls = 0;
    const gate = Promise.withResolvers<undefined>();

    network.use(
      passkeyListHandler(() => [{ ...defaultPasskey, name: currentName }]),
      http.post("/api/auth/passkey/update-passkey", async ({ request }) => {
        const body = v.parse(updatePasskeySchema, await request.json());

        calls += 1;

        if (calls === 1) {
          return HttpResponse.error();
        }

        if (calls === 2) {
          await gate.promise;
        }

        currentName = body.name;

        return HttpResponse.json({
          passkey: { ...defaultPasskey, name: body.name },
        });
      })
    );

    await renderSettingsPage();
    await expect.element(page.getByText("MacBook")).toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "名前を変更" }));
    const field = page.getByLabelText("パスキーの名前");

    await expect.element(field).toHaveValue("MacBook");
    await userEvent.clear(field);
    await expect
      .element(page.getByRole("button", { name: "保存" }))
      .toBeDisabled();

    await userEvent.fill(field, "MacBook Pro");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(page.getByText("名前を変更できませんでした"))
      .toBeVisible();

    await userEvent.fill(field, "MacBook Pro 2");
    await expect
      .element(page.getByText("名前を変更できませんでした"))
      .not.toBeInTheDocument();

    await userEvent.click(page.getByRole("button", { name: "保存" }));
    await expect
      .element(page.getByRole("button", { name: "保存" }))
      .toBeDisabled();

    gate.resolve(undefined);
    await expect.element(page.getByText("MacBook Pro 2")).toBeVisible();
    expect(calls).toBe(2);
  });

  test("名前を変更するのをやめられ、名前が無いパスキーは既定名で出す", async () => {
    network.use(passkeyListHandler(() => [{ ...defaultPasskey, name: null }]));

    await renderSettingsPage();
    await expect.element(page.getByText("MacBook")).not.toBeInTheDocument();

    await userEvent.click(page.getByRole("button", { name: "名前を変更" }));
    await expect.element(page.getByLabelText("パスキーの名前")).toHaveValue("");
    await userEvent.click(page.getByRole("button", { name: "やめる" }));
    await expect
      .element(page.getByLabelText("パスキーの名前"))
      .not.toBeInTheDocument();
  });

  test("パスキーを削除でき、キャンセルでは消さない", async () => {
    let deletedId: string | null = null;

    network.use(
      passwordMethods(true),
      passkeyListHandler(() => [{ ...defaultPasskey, name: null }]),
      http.post("/api/auth/passkey/delete-passkey", async ({ request }) => {
        const body = v.parse(deletePasskeySchema, await request.json());

        deletedId = body.id;

        return HttpResponse.json({ status: true });
      })
    );

    await renderSettingsPage();
    await expect.element(passkeyDeleteButton()).toBeVisible();

    await userEvent.click(passkeyDeleteButton());
    await expect
      .element(
        page.getByRole("heading", { name: "「パスキー」を削除しますか？" })
      )
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));
    await expect
      .element(
        page.getByRole("heading", { name: "「パスキー」を削除しますか？" })
      )
      .not.toBeInTheDocument();
    expect(deletedId).toBeNull();

    await userEvent.click(passkeyDeleteButton());
    await userEvent.click(confirmDeleteButton());

    await expect
      .element(
        page.getByRole("heading", { name: "「パスキー」を削除しますか？" })
      )
      .not.toBeInTheDocument();
    expect(deletedId).toBe(defaultPasskey.id);
  });

  test("パスキーの削除が失敗したらダイアログに理由を出し、開き直すと消す", async () => {
    network.use(
      passwordMethods(true),
      http.post("/api/auth/passkey/delete-passkey", () => HttpResponse.error())
    );

    await renderSettingsPage();

    await userEvent.click(passkeyDeleteButton());
    await userEvent.click(confirmDeleteButton());

    await expect
      .element(page.getByText("削除に失敗しました。もう一度お試しください。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: /キャンセル/u }));
    await userEvent.click(passkeyDeleteButton());

    await expect
      .element(page.getByText("削除に失敗しました。もう一度お試しください。"))
      .not.toBeInTheDocument();
  });

  test("名前を付けずに追加して失敗すると理由を出す", async () => {
    network.use(
      http.get("/api/auth/passkey/generate-register-options", () =>
        HttpResponse.json(
          { code: "ERROR_CEREMONY_ABORTED", message: "cancelled" },
          { status: 400 }
        )
      )
    );

    await renderSettingsPage();

    await userEvent.click(page.getByRole("button", { name: "パスキーを追加" }));

    await expect
      .element(page.getByText("パスキーを登録できませんでした"))
      .toBeVisible();
  });

  test("パスワードサインインを切り替えられる", async () => {
    let passwordEnabled = false;

    network.use(
      rpcMockHandler({
        auth: {
          methods: mockImpl.auth.methods.handler(() => ({
            hasPasskey: true,
            passwordSignInEnabled: passwordEnabled,
          })),
        },
        settings: {
          setPasswordSignIn: mockImpl.settings.setPasswordSignIn.handler(
            ({ input }) => {
              passwordEnabled = input.enabled;

              return { ok: true };
            }
          ),
        },
      })
    );

    await renderSettingsPage();

    await userEvent.click(page.getByRole("button", { name: "有効にする" }));

    await expect
      .element(page.getByRole("button", { name: "無効にする" }))
      .toBeVisible();
    expect(passwordEnabled).toBe(true);
  });

  test("パスワードサインインの切り替えが失敗したら理由を出す", async () => {
    network.use(
      rpcMockHandler({
        settings: {
          setPasswordSignIn: mockImpl.settings.setPasswordSignIn.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await renderSettingsPage();

    await userEvent.click(page.getByRole("button", { name: "有効にする" }));

    await expect
      .element(page.getByText("設定を保存できませんでした"))
      .toBeVisible();
  });

  test("パスキーが無いときはパスワードを無効化できない理由を出す", async () => {
    network.use(
      passkeyListHandler(() => []),
      rpcMockHandler({
        auth: {
          methods: mockImpl.auth.methods.handler(() => ({
            hasPasskey: false,
            passwordSignInEnabled: false,
          })),
        },
        settings: {
          setPasswordSignIn: mockImpl.settings.setPasswordSignIn.handler(
            ({ errors }) => {
              throw errors["no-passkey"]();
            }
          ),
        },
      })
    );

    await renderSettingsPage();

    await expect
      .element(page.getByText(/先にパスキーを登録してください。/u))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "有効にする" }));

    await expect
      .element(
        page.getByText(
          "パスキーを1つ登録するまで、パスワードサインインは無効化できません"
        )
      )
      .toBeVisible();
  });

  test("パスキーを登録し直したあとは、パスキーが無い理由のエラーを出さない", async () => {
    const gate = Promise.withResolvers<undefined>();

    network.use(
      rpcMockHandler({
        settings: {
          setPasswordSignIn: mockImpl.settings.setPasswordSignIn.handler(
            async ({ errors }) => {
              await gate.promise;

              throw errors["no-passkey"]();
            }
          ),
        },
      })
    );

    await renderSettingsPage();
    const toggle = page.getByRole("button", { name: "有効にする" });

    await userEvent.click(toggle);
    await expect.element(toggle).toBeDisabled();
    gate.resolve(undefined);
    await expect.element(toggle).toBeEnabled();
    await expect
      .element(
        page.getByText(
          "パスキーを1つ登録するまで、パスワードサインインは無効化できません"
        )
      )
      .not.toBeInTheDocument();
    await expect
      .element(page.getByText("設定を保存できませんでした"))
      .not.toBeInTheDocument();
  });

  test("認証方法とパスキー一覧が取れなくても既定値で画面を出す", async () => {
    network.use(
      http.get("/api/auth/passkey/list-user-passkeys", () =>
        HttpResponse.json({ message: "list failed" }, { status: 500 })
      ),
      rpcMockHandler({
        auth: {
          methods: mockImpl.auth.methods.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await renderSettingsPage({ withLoader: true });

    await expect
      .element(page.getByRole("heading", { name: "設定" }))
      .toBeVisible();
    await expect
      .element(page.getByText("まだ登録されていません。"))
      .toBeVisible();
    await expect.element(page.getByText("有効")).toBeVisible();
  });

  test("外観を切り替え、エクスポートできる", async () => {
    const gate = Promise.withResolvers<undefined>();
    let exportCalls = 0;

    network.use(
      rpcMockHandler({
        exportAll: mockImpl.exportAll.handler(async () => {
          exportCalls += 1;
          await gate.promise;

          return {
            exportedAt: Date.parse("2026-11-02T18:24:00+09:00"),
            memos: [],
            tags: [],
            user: defaultUser,
          };
        }),
      })
    );

    await renderSettingsPage();

    await userEvent.click(page.getByText("ダーク", { exact: true }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    const button = page.getByRole("button", { name: "エクスポート" });

    await userEvent.click(button);
    await expect.element(button).toBeDisabled();
    gate.resolve(undefined);
    await expect.element(button).toBeEnabled();
    expect(exportCalls).toBe(1);
    await expect
      .element(page.getByText("エクスポートに失敗しました"))
      .not.toBeInTheDocument();
  });

  test("エクスポートが失敗したら理由を出す", async () => {
    network.use(
      rpcMockHandler({
        exportAll: mockImpl.exportAll.handler(() => {
          throw new ORPCError("INTERNAL_SERVER_ERROR");
        }),
      })
    );

    await renderSettingsPage();

    await userEvent.click(page.getByRole("button", { name: "エクスポート" }));

    await expect
      .element(page.getByText("エクスポートに失敗しました"))
      .toBeVisible();
  });
});
