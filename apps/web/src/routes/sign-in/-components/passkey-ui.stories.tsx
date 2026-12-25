import type { ComponentProps } from "react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

import {
  resolvePasskeyErrorMessage,
  resolveTransportErrorMessage,
} from "../-lib/sign-in-error";
import preview from "../../../../.storybook/preview";
import { PasskeyUI } from "./passkey-ui";
import { SignInCard } from "./sign-in-card";

const meta = preview.meta({
  component: PasskeyUI,
  title: "Routes/PasskeyUI",
  args: {
    hasPasskey: true,
    onSignIn: async () => "signed-in" as const,
    onSuccessSignIn: async () => {},
    onTogglePassword: () => {},
    passwordExpanded: false,
    passwordEnabled: true,
  },
  decorators: [
    (Story) => (
      <SignInCard>
        <Story />
      </SignInCard>
    ),
  ],
});

/**
 * 開閉の状態は本番では `route.tsx` が持つ（`showPassword` を `passwordExpanded` と
 * `onTogglePassword` の両方に配る）。story でも同じ形で持たせないと、開いた状態を描けない。
 */
const PasswordToggle = (args: ComponentProps<typeof PasskeyUI>) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <PasskeyUI
        {...args}
        onTogglePassword={() => {
          setExpanded((prev) => !prev);
        }}
        passwordExpanded={expanded}
      />
      {/* 本番では route が開いたときに同idの領域を出す（aria-controls の参照先）。 */}
      {expanded ? <div id="sign-in-password-form" /> : null}
    </>
  );
};

/**
 * パスワード欄を開いた状態。押すと `aria-expanded` が切り替わることまで確かめる。
 * この状態は他の story では描けない（`passwordExpanded` を固定しているため）。
 */
export const PasswordExpanded = meta.story({
  render: (args) => <PasswordToggle {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const toggle = await canvas.findByRole("button", {
      name: "その他の方法でログインする",
    });

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  },
});

export const Default = meta.story();

export const NoPasskey = meta.story({
  args: { hasPasskey: false },
});

export const PasswordDisabled = meta.story({
  args: { passwordEnabled: false },
});

/** パスワードサインインも無効で、パスキーも無い。サーバー上の CLI でしか戻せない。 */
export const LockedOut = meta.story({
  args: { hasPasskey: false, passwordEnabled: false },
});

/** RP ID・origin の設定違い。パスキーを使うしかない。 */
export const EnvironmentUnsupported = meta.story({
  args: {
    onSignIn: async () => {
      throw new Error(
        resolvePasskeyErrorMessage({ code: "ERROR_INVALID_RP_ID", status: 400 })
      );
    },
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: "パスキーでサインイン",
      })
    );
  },
});

/** サーバー側にこのパスキーが無い。端末を変えた・削除済み。 */
export const PasskeyNotFound = meta.story({
  args: {
    onSignIn: async () => {
      throw new Error(
        resolvePasskeyErrorMessage({ code: "PASSKEY_NOT_FOUND", status: 404 })
      );
    },
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: "パスキーでサインイン",
      })
    );
  },
});

/** チャレンジの有効期限切れ。やり直せば通ることがある。 */
export const ChallengeExpired = meta.story({
  args: {
    onSignIn: async () => {
      throw new Error(
        resolvePasskeyErrorMessage({ code: "CHALLENGE_NOT_FOUND", status: 400 })
      );
    },
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: "パスキーでサインイン",
      })
    );
  },
});

/** 署名の検証に失敗した。 */
export const VerificationFailed = meta.story({
  args: {
    onSignIn: async () => {
      throw new Error(
        resolvePasskeyErrorMessage({
          code: "AUTHENTICATION_FAILED",
          status: 500,
        })
      );
    },
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: "パスキーでサインイン",
      })
    );
  },
});

/** 心当たりのないコード。既定の文言になる。 */
export const UnexpectedError = meta.story({
  args: {
    onSignIn: async () => {
      throw new Error(
        resolvePasskeyErrorMessage({ code: "SOMETHING_NEW", status: 400 })
      );
    },
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: "パスキーでサインイン",
      })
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
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: "パスキーでサインイン",
      })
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
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: "パスキーでサインイン",
      })
    );
  },
});
