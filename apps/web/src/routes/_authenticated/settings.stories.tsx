import { ORPCError } from "@orpc/client";
import { expect, screen, userEvent, within } from "storybook/test";

import preview from "../../../.storybook/preview";
import { mswHandlers } from "../../mocks/browser";
import { passkeyListHandler } from "../../mocks/handlers";
import { mockImpl, rpcMockHandler } from "../../mocks/rpc";
import { Route } from "./settings";

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: {
        route: Route,
      },
    },
  },
  title: "Routes/SettingsPage",
});

/** パスキー1つ・パスワードサインイン無効。最後のパスキーは消せない。 */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // サイドバーの足元にも同じ名前が出るので、ページ側に絞って見る。
    const main = within(await canvas.findByRole("main"));

    await expect(await main.findByText("Turf User")).toBeInTheDocument();
    await expect(await canvas.findByText("MacBook")).toBeInTheDocument();
    await expect(
      await canvas.findByText(/最後のパスキーは削除できません/u)
    ).toBeInTheDocument();
    await expect(
      await canvas.findByRole("button", { name: "削除" })
    ).toBeDisabled();
  },
});

/** パスキーが2つ。削除の前に確認ダイアログが出て、やめれば何も消えない。 */
export const TwoPasskeys = meta.story({
  loaders: [
    mswHandlers(
      passkeyListHandler(() => [
        {
          aaguid: "00000000-0000-0000-0000-000000000000",
          backedUp: true,
          counter: 0,
          createdAt: "2026-10-01T09:00:00+09:00",
          credentialID: "mock-credential-id",
          deviceType: "multiDevice",
          id: "passkey-1",
          name: "MacBook",
          publicKey: "mock-public-key",
          transports: "internal",
          userId: "mock-user-id",
        },
        {
          aaguid: "00000000-0000-0000-0000-000000000000",
          backedUp: false,
          counter: 0,
          createdAt: "2026-10-02T09:00:00+09:00",
          credentialID: "mock-credential-id-2",
          deviceType: "multiDevice",
          id: "passkey-2",
          name: "iPhone",
          publicKey: "mock-public-key",
          transports: "internal",
          userId: "mock-user-id",
        },
      ])
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const deleteButtons = await canvas.findAllByRole("button", {
      name: "削除",
    });

    const [firstDelete] = deleteButtons;

    if (firstDelete === undefined) {
      throw new Error("削除ボタンがありません");
    }

    await expect(firstDelete).toBeEnabled();
    await userEvent.click(firstDelete);

    await expect(
      await screen.findByRole("alertdialog", { name: /MacBook/u })
    ).toBeInTheDocument();
    await expect(
      await screen.findByRole("heading", { name: /削除しますか/u })
    ).toBeInTheDocument();

    await userEvent.click(
      await screen.findByRole("button", { name: /キャンセル/u })
    );

    await expect(await canvas.findByText("MacBook")).toBeInTheDocument();
  },
});

/** パスキーが未登録。パスワードサインインは無効化できない。 */
export const NoPasskey = meta.story({
  loaders: [
    mswHandlers(
      passkeyListHandler(() => []),
      rpcMockHandler({
        auth: {
          methods: mockImpl.auth.methods.handler(() => ({
            hasPasskey: false,
            passwordSignInEnabled: true,
          })),
        },
      })
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      await canvas.findByText("まだ登録されていません。")
    ).toBeInTheDocument();
    await expect(
      await canvas.findByRole("button", { name: "無効にする" })
    ).toBeDisabled();
  },
});

/** エクスポートがサーバーエラーになった状態。 */
export const ExportError = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        exportAll: mockImpl.exportAll.handler(() => {
          throw new ORPCError("INTERNAL_SERVER_ERROR");
        }),
      })
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole("button", { name: "エクスポート" })
    );

    await expect(
      await canvas.findByText("エクスポートに失敗しました")
    ).toBeInTheDocument();
  },
});
