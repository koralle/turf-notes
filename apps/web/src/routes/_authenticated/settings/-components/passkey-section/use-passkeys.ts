import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { passkeysQuery } from "../../../../../features/auth/queries";
import { authMethodsQuery } from "../../../../../rpc/queries";

export const usePasskeys = () => {
  const [renamingId, setRenamingId] = useState<string | null>(null);

  const passkeys = useQuery(passkeysQuery);
  const methods = useQuery(authMethodsQuery);

  const passkeyList = passkeys.data?.data ?? [];

  return {
    clearRename: () => {
      setRenamingId(null);
    },
    // パスワードサインインが無効なときに最後の1つを消すと、サインイン手段が無くなる。
    lastPasskeyLocked:
      passkeyList.length === 1 && methods.data?.passwordSignInEnabled !== true,
    passkeyList,
    renamingId,
    startRename: (id: string) => {
      setRenamingId(id);
    },
  };
};
