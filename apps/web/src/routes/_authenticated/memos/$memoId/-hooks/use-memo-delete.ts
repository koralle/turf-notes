import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  useCanGoBack,
  useNavigate,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { announce } from "../../../../../features/layout/live-announcement";
import {
  useMemoBackState,
  useMemoBackTarget,
} from "../../../../../features/memo/memo-back";
import { client, orpc } from "../../../../../rpc/client";
import { memoQuery } from "../../../../../rpc/queries";

export const useMemoDelete = (memoId: string) => {
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const { origin, viaHistory } = useMemoBackState();
  const backTarget = useMemoBackTarget();
  const queryClient = useQueryClient();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const pendingCleanUp = useRef(false);
  const deletedAtKey = useRef<string | null>(null);

  const location = useRouterState({
    select: (routerState) => routerState.location,
  });

  const locationKey = location.state.__TSR_key ?? location.href;

  // 削除した画面を離れたらキャッシュを捨てる。表示中に捨てると、この画面が消した
  // メモを取り直して 404 になる（React の use() もエラーになる）。
  useEffect(
    () => () => {
      if (!pendingCleanUp.current) {
        return;
      }

      pendingCleanUp.current = false;
      // 削除したメモの詳細だけはもう取れないので、無効化ではなく捨てる（取り直すと 404 になる）。
      queryClient.removeQueries({ queryKey: memoQuery(memoId).queryKey });
      void queryClient.invalidateQueries({ queryKey: orpc.memos.key() });
    },
    [memoId, queryClient]
  );

  useEffect(() => {
    if (!pendingCleanUp.current || locationKey === deletedAtKey.current) {
      return;
    }

    if (location.pathname === `/memos/${memoId}`) {
      // 履歴が同じメモの URL に戻った場合、削除済みのメモを表示し続けないよう離脱する。
      const originPathname =
        origin?.kind === "path" ? origin.href.split(/[?#]/u)[0] : undefined;

      const originIsSameMemo =
        (origin?.kind === "memo" && origin.memoId === memoId) ||
        originPathname === `/memos/${memoId}`;

      if (origin === undefined || originIsSameMemo) {
        void navigate({ replace: true, to: "/" });
      } else {
        void navigate({ ...backTarget, replace: true });
      }
    }
  }, [backTarget, location.pathname, locationKey, memoId, navigate, origin]);

  const remove = useMutation({
    mutationFn: async () => await client.memos.delete({ id: memoId }),
    onSuccess: async () => {
      setDeleteDialogOpen(false);
      deletedAtKey.current = locationKey;
      pendingCleanUp.current = true;
      announce("メモを削除しました");
      // タグの件数はタグ一覧・サイドバーが出している。
      void queryClient.invalidateQueries({ queryKey: orpc.tags.key() });

      if (viaHistory && canGoBack) {
        // 参照元のメモ詳細など、前の履歴が持つ origin state を保つために戻る。
        router.history.back();

        return;
      }

      await navigate({ ...backTarget, replace: true });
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
