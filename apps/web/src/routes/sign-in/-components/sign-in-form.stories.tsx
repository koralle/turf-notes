import { userEvent, within } from "storybook/test";

import {
  resolvePasswordErrorMessage,
  resolveTransportErrorMessage,
} from "../-lib/sign-in-error";
import preview from "../../../../.storybook/preview";
import { SignInCard } from "./sign-in-card";
import { SignInForm } from "./sign-in-form";

const meta = preview.meta({
  component: SignInForm,
  title: "Routes/SignInForm",
  args: {
    onSignIn: async () => {},
    onSuccessSignIn: async () => {},
  },
  decorators: [
    (Story) => (
      <SignInCard>
        <Story />
      </SignInCard>
    ),
  ],
});

export const Default = meta.story();

/**
 * 入力の不備。サーバーへは行かず、項目ごとにエラーが出る。
 * 送信ボタンだけ押すと両方の項目が埋まっていない状態になる。
 */
export const InvalidInput = meta.story({
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: "パスワードでサインイン",
      })
    );
  },
});

/** 401。資格情報の誤りかどうかは区別せずに返す。 */
export const WrongCredentials = meta.story({
  args: {
    onSignIn: async () => {
      throw new Error(resolvePasswordErrorMessage({ status: 401 }));
    },
  },
  play: async ({ canvasElement }) => {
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
  },
});

/** オフラインや接続断（fetch の TypeError）。 */
export const NetworkError = meta.story({
  args: {
    onSignIn: async () => {
      throw new Error(
        resolveTransportErrorMessage(new TypeError("Failed to fetch"))
      );
    },
  },
  play: async ({ canvasElement }) => {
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
  },
});

/** `fetchOptions.timeout` による打ち切り（AbortError）。 */
export const NoResponse = meta.story({
  args: {
    onSignIn: async () => {
      throw new Error(
        resolveTransportErrorMessage(new DOMException("", "AbortError"))
      );
    },
  },
  play: async ({ canvasElement }) => {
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
  },
});

/** 5xx と、原因の分からない失敗。文言は同じ既定のものになる。 */
export const ServerError = meta.story({
  args: {
    onSignIn: async () => {
      throw new Error(resolvePasswordErrorMessage({ status: 500 }));
    },
  },
  play: async ({ canvasElement }) => {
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
  },
});
