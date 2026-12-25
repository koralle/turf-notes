import { ORPCError } from "@orpc/client";

import preview from "../../../../.storybook/preview";
import { mswHandlers } from "../../../mocks/browser";
import { passkeyListHandler } from "../../../mocks/handlers";
import { mockImpl, rpcMockHandler } from "../../../mocks/rpc";
import { Route } from "./";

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
export const Default = meta.story({});

/** パスキーが2つ。削除の前に確認ダイアログが出て、やめれば何も消えない。 */
export const TwoPasskeys = meta.story({
  loaders: [
    mswHandlers(
      passkeyListHandler([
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
});

/** パスキーが未登録。パスワードサインインは無効化できない。 */
export const NoPasskey = meta.story({
  loaders: [
    mswHandlers(
      passkeyListHandler([]),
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
});
