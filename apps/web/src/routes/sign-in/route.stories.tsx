import { HttpResponse, http } from "msw/http";

import preview from "../../../.storybook/preview";
import { mswHandlers } from "../../mocks/browser";
import { mockImpl, rpcMockHandler } from "../../mocks/rpc";
import { Route } from "./route";

const noPasskeyRpcHandler = () =>
  rpcMockHandler({
    auth: {
      methods: mockImpl.auth.methods.handler(() => ({
        hasPasskey: false,
        passwordSignInEnabled: true,
      })),
    },
  });

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: {
        route: Route,
      },
    },
  },
  title: "Routes/SignInPage",
});

/** パスキーが既定。パスワード欄は「その他の方法」を開いたときだけ出る。 */
export const Default = meta.story();

/** パスキーが未登録。パスワード欄が最初から出る（区切り線は出ない）。 */
export const NoPasskey = meta.story({
  loaders: [mswHandlers(noPasskeyRpcHandler())],
});

/** パスキーも無く、パスワードサインインも無効。サーバー上の CLI でしか戻せない。 */
export const LockedOut = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        auth: {
          methods: mockImpl.auth.methods.handler(() => ({
            hasPasskey: false,
            passwordSignInEnabled: false,
          })),
        },
      })
    ),
  ],
});

/** パスキーとパスワードの両方が使える状態。「その他の方法」からパスワード欄を開ける。 */
export const PasswordEnabled = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        auth: {
          methods: mockImpl.auth.methods.handler(() => ({
            hasPasskey: true,
            passwordSignInEnabled: true,
          })),
        },
      })
    ),
  ],
});

/** パスワード認証が 401 を返したとき、共通の認証失敗文言を出す。 */
export const WrongPassword = meta.story({
  loaders: [
    mswHandlers(
      noPasskeyRpcHandler(),
      http.post("/api/auth/sign-in/username", () =>
        HttpResponse.json(
          {
            code: "INVALID_USERNAME_OR_PASSWORD",
            message: "Invalid credentials",
          },
          { status: 401 }
        )
      )
    ),
  ],
});

/** 認証 API が 500 を返したとき、再試行を促す文言を出す。 */
export const ServerError = meta.story({
  loaders: [
    mswHandlers(
      noPasskeyRpcHandler(),
      http.post("/api/auth/sign-in/username", () =>
        HttpResponse.json({ message: "Internal Server Error" }, { status: 500 })
      )
    ),
  ],
});
