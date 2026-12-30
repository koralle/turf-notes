import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import type { TagId } from "@turf-notes/domain";
import type { MemoPayload, PendingTag } from "@turf-notes/ui";
import { useState } from "react";

import { client, errorCode, orpc } from "../../../../../rpc/client";

const saveErrorMessages = new Map([
  ["memo-conflict", "他の画面で更新されています。読み込み直してください"],
]);

/** push/replace のブロックは reset で即座に解除され、popstate は来ない。 */
const noRollbackPopActions = new Set(["PUSH", "REPLACE"]);

/** 作成は冪等なので、保存をやり直してもタグは重複しない。 */
const createPendingTags = async (
  pendingTags: PendingTag[]
): Promise<TagId[]> => {
  const created = await Promise.all(
    pendingTags.map(async (tag) => await client.tags.create(tag))
  );

  return created.map((tag) => tag.id);
};

interface PendingNavigation {
  action: string;
  next: { pathname: string };
  proceed: () => void;
  reset: () => void;
}

/** 項目エラーは送信前に画面が弾くので、ここに残るのはサーバーの失敗だけ。 */
export const useSaveMemo = ({
  memo,
  onSaved,
  pendingNavigation = null,
  pendingTags,
}: {
  memo: MemoDetail | undefined;
  onSaved: () => void;
  pendingNavigation?: PendingNavigation | null;
  pendingTags: PendingTag[];
}) => {
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const queryClient = useQueryClient();

  // 編集から保存したときは詳細が直前の履歴にある。詳細を積み増すと戻るで編集へ戻るため、
  // 既存メモは履歴を戻り、新規や直接開いたときだけ詳細で置き換える。
  const goToDetail = async (id: string) => {
    if (pendingNavigation !== null) {
      // 「戻る」のブロック中に保存したら、その戻り先が詳細ならそのまま通す。
      if (pendingNavigation.next.pathname === `/memos/${id}`) {
        pendingNavigation.proceed();

        return;
      }

      // 詳細以外への戻り（新規メモのホームなど）は中止してから詳細へ移る。
      // reset の巻き戻しは popstate で返るので、戻り切る前に replace すると
      // ブラウザの URL と表示が食い違う。
      let rolledBack: Promise<undefined> | null = null;

      if (!noRollbackPopActions.has(pendingNavigation.action)) {
        const { promise, resolve } = Promise.withResolvers<undefined>();

        window.addEventListener(
          "popstate",
          () => {
            resolve(undefined);
          },
          { once: true }
        );
        rolledBack = promise;
      }

      pendingNavigation.reset();

      if (rolledBack !== null) {
        await rolledBack;
      }
    }

    if (memo !== undefined && canGoBack) {
      router.history.back();

      return;
    }

    await navigate({
      params: { memoId: id },
      replace: true,
      to: "/memos/$memoId",
    });
  };

  // 保存だけ成功して移動が失敗したときの再試行で、二重に作成しないために控える。
  const [saved, setSaved] = useState<{
    id: string;
    payloadJson: string;
  } | null>(null);

  const save = useMutation({
    mutationFn: async (payload: MemoPayload) => {
      // 作るのは画面で明示的に追加した保留タグだけ。本文の #名前 はサーバーが
      // 既存タグを付ける（無い名前は作らない）。ここで作ると、消したタグ・変えた名前が
      // 古い #名前 から復活する（ADR-0007）。
      const createdTagIds = await createPendingTags(pendingTags);

      const body = {
        ...payload,
        tagIds: [...new Set([...payload.tagIds, ...createdTagIds])],
      };

      return memo === undefined
        ? await client.memos.create(body)
        : await client.memos.update({
            id: memo.id,
            version: memo.version,
            ...body,
          });
    },
    onSuccess: async (result, payload) => {
      setSaved({
        id: result.id,
        payloadJson: JSON.stringify({ payload, pendingTags }),
      });

      try {
        onSaved();
        await queryClient.invalidateQueries({ queryKey: orpc.memos.key() });
        await queryClient.invalidateQueries({ queryKey: orpc.tags.key() });
        await goToDetail(result.id);
      } catch {
        // 保存自体は成功している。後処理の失敗を保存失敗として扱わない
        // （失敗表示を出して再保存させるとメモが二重にできる）。
      }
    },
  });

  // Transition 内で reject させない。理由は mutation.error から下で出す。
  const submitAction = async (payload: MemoPayload) => {
    // 前回の保存が成功している同じ内容なら、作り直さず詳細への移動だけを試みる。
    if (
      saved !== null &&
      saved.payloadJson === JSON.stringify({ payload, pendingTags })
    ) {
      try {
        onSaved();
        await goToDetail(saved.id);
      } catch {
        // 移動できなくても保存は済んでいる。もう一度押せば再試行できる。
      }

      return;
    }

    setSaved(null);

    try {
      await save.mutateAsync(payload);
    } catch {
      // mutation.error が理由を持つ。
    }
  };

  return {
    isPending: save.isPending,
    // 他の画面で先に保存されていたら、こちらの内容は上書きせずに知らせる。
    saveErrorMessage: save.isError
      ? (saveErrorMessages.get(errorCode(save.error)) ?? "保存に失敗しました")
      : null,
    submitAction,
  };
};
