import { Button, ErrorBanner } from "@turf-notes/ui";
import { ChevronDown, ChevronUp, Fingerprint } from "lucide-react";
import { useTransition } from "react";
import { css } from "styled-system/css";

import { useSignIn } from "../../-hooks/use-sign-in";
import type { PasskeySignInOutcome } from "../../-lib/passkey-sign-in";

const hint = css({
  color: "textSecondary",
  fontSize: "meta",
  lineHeight: 1.8,
  mb: "xl",
});

const secondary = css({
  mt: "lg",
  w: "100%",
});

const recoveryNote = css({
  color: "textTertiary",
  fontSize: "meta",
  lineHeight: 1.7,
  mt: "lg",
});

const bannerSpacing = css({ mb: "xl" });

/** パスキーを使えないときの最後の手段。サーバーにアクセスできる人だけが戻せる（ADR-0002）。 */
const RecoveryNote = () => (
  <div className={recoveryNote}>
    パスキーを使えない場合は、サーバー上で
    <code> pnpm --filter @turf-notes/api enable-password </code>
    を実行するとパスワードサインインを戻せます。
  </div>
);

interface PasskeyUIProps {
  hasPasskey: boolean;
  onSignIn: () => Promise<PasskeySignInOutcome>;
  onSuccessSignIn: (outcome: PasskeySignInOutcome) => Promise<void>;
  onTogglePassword: () => void;
  /** パスワード欄の開閉。開閉ボタンの `aria-expanded` になる。 */
  passwordExpanded: boolean;
  passwordEnabled: boolean;
}

export const PasskeyUI = ({
  hasPasskey,
  onSignIn,
  onSuccessSignIn,
  onTogglePassword,
  passwordExpanded,
  passwordEnabled,
}: PasskeyUIProps) => {
  const passkey = useSignIn({
    onSignIn,
    onSuccess: onSuccessSignIn,
  });

  const [isSigningIn, startSignIn] = useTransition();
  const isPending = isSigningIn || passkey.isPending;

  const label = "パスキーでサインイン";

  if (!hasPasskey) {
    return (
      <>
        <div className={hint}>
          {passwordEnabled
            ? "パスキーが未登録です。メールアドレスとパスワードでサインインしてください。"
            : "パスキーが未登録で、パスワードサインインも無効です。"}
        </div>
        {passwordEnabled ? null : <RecoveryNote />}
      </>
    );
  }

  return (
    <>
      <div className={hint}>登録済みのパスキーでサインインします。</div>
      {passkey.error === null ? null : (
        <ErrorBanner className={bannerSpacing}>{passkey.error}</ErrorBanner>
      )}
      <Button
        // 保留に入ると RAC がボタン名を assertive で読み上げるので、名前を進行中の文言に差し替える。
        aria-label={isPending ? `${label}しています` : label}
        className={css({ w: "100%" })}
        isPending={isPending}
        onPress={() => {
          startSignIn(async () => {
            await passkey.signInAction();
          });
        }}
        size="lg"
      >
        <Fingerprint aria-hidden="true" size={16} />
        {label}
      </Button>
      {passwordEnabled ? (
        <Button
          {...(passwordExpanded
            ? { "aria-controls": "sign-in-password-form" }
            : {})}
          aria-expanded={passwordExpanded}
          className={secondary}
          onPress={onTogglePassword}
          variant="subtle"
        >
          <Chevron expanded={passwordExpanded} />
          その他の方法でログインする
        </Button>
      ) : (
        <RecoveryNote />
      )}
    </>
  );
};

const Chevron = ({ expanded }: { expanded: boolean }) => {
  if (expanded) {
    return <ChevronUp aria-hidden="true" size={14} />;
  }

  return <ChevronDown aria-hidden="true" size={14} />;
};
