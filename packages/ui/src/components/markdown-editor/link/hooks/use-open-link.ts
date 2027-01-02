import { useCallback, useState } from "react";

import { openLinkUrl } from "../open-link-url";

export interface OpenLinkControl {
  readonly cancelPendingOpen: () => void;
  readonly confirmOpen: (href: string) => void;
  readonly confirmPendingOpen: () => void;
  readonly pendingOpenUrl: string | null;
}

/** 別タブでリンクを開く操作と、未保存時の確認ダイアログの状態を担う。 */
export const useOpenLink = (isDirty: boolean): OpenLinkControl => {
  const [pendingOpenUrl, setPendingOpenUrl] = useState<string | null>(null);

  const confirmOpen = useCallback(
    (href: string): void => {
      if (isDirty) {
        setPendingOpenUrl(href);

        return;
      }

      openLinkUrl(href);
    },
    [isDirty]
  );

  const confirmPendingOpen = useCallback(() => {
    if (pendingOpenUrl !== null) {
      openLinkUrl(pendingOpenUrl);
    }

    setPendingOpenUrl(null);
  }, [pendingOpenUrl]);

  const cancelPendingOpen = useCallback(() => {
    setPendingOpenUrl(null);
  }, []);

  return { cancelPendingOpen, confirmOpen, confirmPendingOpen, pendingOpenUrl };
};
