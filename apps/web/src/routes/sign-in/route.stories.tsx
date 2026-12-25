import { HttpResponse, http } from "msw/http";
import { expect, userEvent, waitFor, within } from "storybook/test";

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

const submitPasswordSignIn = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);

  await userEvent.type(
    await canvas.findByLabelText("メールアドレス"),
    "turf@example.com"
  );
  await userEvent.type(
    await canvas.findByLabelText("パスワード"),
    "correct-horse-battery"
  );
  await userEvent.click(
    await canvas.findByRole("button", { name: "パスワードでサインイン" })
  );

  return canvas;
};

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

/**
 * 「その他の方法」でパスワード欄を開いた状態。
 * route の `showPassword` が `aria-expanded` と欄の表示に届いていることまで確かめる。
 */
export const PasswordExpanded = meta.story({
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const toggle = await canvas.findByRole("button", {
      name: "その他の方法でログインする",
    });

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByLabelText("メールアドレス")).toBeNull();

    await userEvent.click(toggle);

    // 押下後の再描画は次のフレームなので、状態が届くまで待ってから見る。
    await waitFor(async () => {
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
    });
    await expect(
      await canvas.findByLabelText("メールアドレス")
    ).toBeInTheDocument();
  },
});

/** パスワード認証が 401 を返したとき、共通の認証失敗文言を出す。 */
export const WrongPassword = meta.story({
  loaders: [
    mswHandlers(
      noPasskeyRpcHandler(),
      http.post("/api/auth/sign-in/email", () =>
        HttpResponse.json(
          { code: "INVALID_EMAIL_OR_PASSWORD", message: "Invalid credentials" },
          { status: 401 }
        )
      )
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = await submitPasswordSignIn(canvasElement);

    await expect(
      await canvas.findByText("メールアドレスかパスワードが違います")
    ).toBeInTheDocument();
  },
});

/** 認証 API が 500 を返したとき、再試行を促す文言を出す。 */
export const ServerError = meta.story({
  loaders: [
    mswHandlers(
      noPasskeyRpcHandler(),
      http.post("/api/auth/sign-in/email", () =>
        HttpResponse.json({ message: "Internal Server Error" }, { status: 500 })
      )
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = await submitPasswordSignIn(canvasElement);

    await expect(
      await canvas.findByText(
        "サインインに失敗しました。もう一度お試しください。"
      )
    ).toBeInTheDocument();
  },
});
