import { Button } from "@turf-notes/ui";
import { LogOut, User } from "lucide-react";
import { css } from "styled-system/css";

import { accountRow, muted, section, sectionTitle } from "../../-lib/styles";
import { useAccount } from "./use-account";

export const AccountSection = () => {
  const { email, isSigningOut, name, signOut } = useAccount();

  return (
    <div className={section}>
      <h2 className={sectionTitle}>
        <User aria-hidden="true" size={16} />
        アカウント
      </h2>
      <div className={accountRow}>
        <div className={css({ flex: 1, minWidth: 0 })}>
          <div className={css({ fontSize: "ui" })}>{name ?? "…"}</div>
          <div className={muted}>{email ?? ""}</div>
        </div>
        <Button
          className={css({
            // 押せるボタンなので、区切り線ではなく 3:1 を満たす borderDefault。
            borderColor: "borderDefault",
            borderRadius: "7px",
            borderStyle: "solid",
            borderWidth: "1px",
            flexShrink: 0,
            w: { base: "100%", md: "auto" },
          })}
          isDisabled={isSigningOut}
          onPress={signOut}
          size="sm"
          variant="danger"
        >
          <LogOut aria-hidden="true" size={13} />
          サインアウト
        </Button>
      </div>
    </div>
  );
};
