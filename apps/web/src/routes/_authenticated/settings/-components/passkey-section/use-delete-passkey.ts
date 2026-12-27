import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { authClient } from "../../../../../features/auth/auth-client";
import { passkeysQuery } from "../../../../../features/auth/queries";
import { orpc } from "../../../../../rpc/client";

interface DeleteTarget {
  id: string;
  name: string;
}

export const useDeletePasskey = () => {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const deletePasskey = useMutation({
    mutationFn: async (id: string) =>
      await authClient.passkey.deletePasskey({ id }),
    onSuccess: async () => {
      setDeleteTarget(null);
      await queryClient.invalidateQueries({
        queryKey: passkeysQuery.queryKey,
      });
      await queryClient.invalidateQueries({
        queryKey: orpc.auth.methods.key(),
      });
    },
  });

  // Transition 内で reject させない。理由は mutation.error から下で出す。
  const deleteAction = async () => {
    /* v8 ignore if -- @preserve 確認ダイアログが開いているときだけ呼ばれ、対象は必ずある */
    if (deleteTarget === null) {
      return;
    }

    try {
      await deletePasskey.mutateAsync(deleteTarget.id);
    } catch {
      // mutation.error が理由を持つ。
    }
  };

  return {
    closeDeleteDialog: () => {
      setDeleteTarget(null);
    },
    deleteAction,
    deleteFailed: deletePasskey.isError,
    deleteTarget,
    requestDelete: (target: DeleteTarget) => {
      // 前回の失敗表示を持ち越さない。
      deletePasskey.reset();
      setDeleteTarget(target);
    },
  };
};
