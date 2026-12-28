import { Button, ErrorBanner } from "@turf-notes/ui";
import { Lock } from "lucide-react";
import { css } from "styled-system/css";

import { errorSpacing, muted, section, sectionTitle } from "../../-lib/styles";
import { usePasswordSignIn } from "./use-password-sign-in";

export const PasswordSection = () => {
  const { canToggle, hasPasskey, passwordEnabled, toggle, toggleErrorCode } =
    usePasswordSignIn();

  return (
    <div className={section}>
      <h2 className={sectionTitle}>
        <Lock aria-hidden="true" size={16} />
        パスワードサインイン
      </h2>
      <div
        className={css({
          alignItems: "center",
          display: "flex",
          flexWrap: "wrap",
          gap: "lg",
          mt: "lg",
        })}
      >
        <div className={css({ flex: 1, minWidth: 0 })}>
          <div className={css({ fontSize: "ui" })}>
            {passwordEnabled ? "有効" : "無効"}
          </div>
          <div className={muted}>
            無効にすると、パスキーだけがサインイン手段になります。
            {hasPasskey ? "" : "先にパスキーを登録してください。"}
          </div>
        </div>
        <Button
          isDisabled={!canToggle}
          onPress={toggle}
          size="sm"
          variant="subtle"
        >
          {passwordEnabled ? "無効にする" : "有効にする"}
        </Button>
      </div>
      <div
        className={css({
          color: "textTertiary",
          fontSize: "meta",
          mt: "lg",
        })}
      >
        パスキーを全部失った場合は、サーバー上で
        <code> pnpm --filter @turf-notes/api enable-password </code>
        を実行すると戻せます。
      </div>
      {toggleErrorCode === null ? null : (
        <ErrorBanner className={errorSpacing}>
          {toggleErrorCode === "no-passkey"
            ? "パスキーを1つ登録するまで、パスワードサインインは無効化できません"
            : "設定を保存できませんでした"}
        </ErrorBanner>
      )}
    </div>
  );
};
