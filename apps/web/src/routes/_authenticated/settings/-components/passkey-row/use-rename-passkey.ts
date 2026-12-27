import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { authClient } from "../../../../../features/auth/auth-client";
import { passkeysQuery } from "../../../../../features/auth/queries";
import { orpc } from "../../../../../rpc/client";

interface UseRenamePasskeyProps {
  id: string;
  onRenameDone: () => void;
}

export const useRenamePasskey = ({
  id,
  onRenameDone,
}: UseRenamePasskeyProps) => {
  const queryClient = useQueryClient();
  const [value, setValue] = useState("");

  const rename = useMutation({
    mutationFn: async (name: string) =>
      await authClient.passkey.updatePasskey({ id, name }),
    onSuccess: async () => {
      onRenameDone();
      await queryClient.invalidateQueries({ queryKey: passkeysQuery.queryKey });
      await queryClient.invalidateQueries({
        queryKey: orpc.auth.methods.key(),
      });
    },
  });

  return {
    // 空の名前では保存させない。
    canSave: value.trim() !== "" && !rename.isPending,
    change: (next: string) => {
      setValue(next);

      // 前回の失敗表示を持ち越さない。
      if (rename.isError) {
        rename.reset();
      }
    },
    isError: rename.isError,
    // 名前は行が持っているので、編集を始めた行の入力欄に初期値を入れる。
    start: (name: string) => {
      setValue(name);
    },
    save: () => {
      rename.mutate(value.trim());
    },
    value,
  };
};
