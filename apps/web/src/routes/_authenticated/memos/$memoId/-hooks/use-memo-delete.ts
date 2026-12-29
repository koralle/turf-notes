import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { useMemoBackTarget } from "../../../../../features/memo/memo-back";
import { client, orpc } from "../../../../../rpc/client";

export const useMemoDelete = (memoId: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const backTarget = useMemoBackTarget();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const remove = useMutation({
    mutationFn: async () => await client.memos.delete({ id: memoId }),
    onSuccess: async () => {
      setDeleteDialogOpen(false);
      // 先に画面を離れる。表示中にキャッシュを捨てると、この画面が消したメモを
      // 取り直して 404 になる（React の use() もエラーになる）。
      await navigate({ ...backTarget, replace: true });
      // 削除したメモはもう取れないので、無効化ではなく捨てる（取り直すと 404 になる）。
      queryClient.removeQueries({ queryKey: orpc.memos.key() });
      // タグの件数はタグ一覧・サイドバーが出している。
      await queryClient.invalidateQueries({ queryKey: orpc.tags.key() });
    },
  });

  // Transition 内で reject させない。理由は mutation.error から下で出す。
  const deleteAction = async () => {
    try {
      await remove.mutateAsync();
    } catch {
      // mutation.error が理由を持つ。
    }
  };

  const requestDelete = () => {
    // 前回の失敗表示を持ち越さない。
    remove.reset();
    setDeleteDialogOpen(true);
  };

  return {
    deleteAction,
    deleteDialogOpen,
    isDeleteError: remove.isError,
    onDeleteDialogOpenChange: setDeleteDialogOpen,
    requestDelete,
  };
};
