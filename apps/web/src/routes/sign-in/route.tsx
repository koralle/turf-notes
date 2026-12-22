import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ViewTransition, startTransition, useState } from "react";
import { css } from "styled-system/css";

import { authMethodsQuery } from "../../rpc/queries";
import { PasskeyUI } from "./-components/passkey-ui";
import { SignInCard } from "./-components/sign-in-card";
import { SignInForm } from "./-components/sign-in-form";
import type { PasskeySignInOutcome } from "./-lib/passkey-sign-in";
import { signInWithPasskey } from "./-lib/passkey-sign-in";
import { signInWithPassword } from "./-lib/password-sign-in";

export const Route = createFileRoute("/sign-in")({
  // 温めないと、SSR した HTML がパスワード入力欄だけの仮の姿になり、
  // ハイドレートでパスキーボタンに差し替わる。
  loader: async ({ context }) => {
    try {
      await context.queryClient.query(authMethodsQuery);
    } catch {
      // 取れなくても画面は出す（パスワードの既定表示になるだけ）。
    }
  },
  head: () => ({ meta: [{ title: "サインイン · Turf Notes" }] }),
  component: SignInPage,
});

const divider = css({
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  color: "textTertiary",
  fontSize: "0.65625rem",
  letterSpacing: "0.08em",
  mt: "xl",
  pt: "xl",
  textAlign: "center",
});

function SignInPage() {
  const [showPassword, setShowPassword] = useState(false);

  const methods = useQuery(authMethodsQuery);

  const hasPasskey = methods.data?.hasPasskey ?? false;
  const passwordEnabled = methods.data?.passwordSignInEnabled ?? true;

  const navigate = useNavigate();
  // パスキーが既定。パスワード欄は「パスキーが未登録」か「その他の方法」を開いたときだけ出す。
  const passwordFormShown = passwordEnabled && (showPassword || !hasPasskey);
  // 区切りはパスキーの案内の下にパスワード欄が続くときだけ要る。
  const dividerShown = passwordEnabled && hasPasskey && showPassword;

  const onSuccessPasswordSignIn = async () => {
    await navigate({ to: "/" });
  };

  const onSuccessPasskeySignIn = async (outcome: PasskeySignInOutcome) => {
    if (outcome === "signed-in") {
      await navigate({ to: "/" });
    }
  };

  return (
    <SignInCard>
      <PasskeyUI
        hasPasskey={hasPasskey}
        onSignIn={signInWithPasskey}
        onSuccessSignIn={onSuccessPasskeySignIn}
        onTogglePassword={() => {
          startTransition(() => {
            setShowPassword((prev) => !prev);
          });
        }}
        passwordExpanded={showPassword}
        passwordEnabled={passwordEnabled}
      />

      {passwordFormShown ? (
        <ViewTransition default="none" enter="auto" exit="auto">
          <div id="sign-in-password-form">
            {dividerShown ? (
              <div className={divider}>パスワードでサインイン</div>
            ) : null}
            <SignInForm
              onSignIn={signInWithPassword}
              onSuccessSignIn={onSuccessPasswordSignIn}
            />
          </div>
        </ViewTransition>
      ) : null}
    </SignInCard>
  );
}
