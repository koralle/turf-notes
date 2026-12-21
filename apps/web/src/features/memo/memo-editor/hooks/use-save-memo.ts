import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import {
  defaultTagKind,
  extractHashtagNames,
  normalizeTagName,
} from "@turf-notes/domain";
import type { TagId } from "@turf-notes/domain";
import type { MemoPayload, PendingTag } from "@turf-notes/ui";

import { client, errorCode, orpc } from "../../../../rpc/client";

const saveErrorMessages = new Map([
  ["memo-conflict", "他の画面で更新されています。読み込み直してください"],
]);

/** 作成は冪等なので、保存をやり直してもタグは重複しない。 */
const createPendingTags = async (
  pendingTags: PendingTag[]
): Promise<TagId[]> => {
  const created = await Promise.all(
    pendingTags.map(async (tag) => await client.tags.create(tag))
  );

  return created.map((tag) => tag.id);
};

/** 項目エラーは送信前に画面が弾くので、ここに残るのはサーバーの失敗だけ。 */
export const useSaveMemo = ({
  memo,
  onSaved,
  pendingTags,
}: {
  memo: MemoDetail | undefined;
  onSaved: () => void;
  pendingTags: PendingTag[];
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: async (payload: MemoPayload) => {
      // 本文・タイトルの #名前 のうち保留タグに無いものは既定の種類で作る。
      // 種類を選んだ分は候補操作で保留タグに入っている。既存の名前でも作成は冪等。
      const pendingNames = new Set(
        pendingTags.map((tag) => normalizeTagName(tag.name))
      );

      const hashtagPendings: PendingTag[] = extractHashtagNames(
        `${payload.title ?? ""}\n${payload.body}`
      )
        .filter((name) => !pendingNames.has(normalizeTagName(name)))
        .map((name) => ({ kind: defaultTagKind, name }));

      const createdTagIds = await createPendingTags([
        ...pendingTags,
        ...hashtagPendings,
      ]);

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
    onSuccess: async (result) => {
      onSaved();
      await queryClient.invalidateQueries({ queryKey: orpc.memos.key() });
      await queryClient.invalidateQueries({ queryKey: orpc.tags.key() });
      await navigate({ params: { memoId: result.id }, to: "/memos/$memoId" });
    },
  });

  return {
    isPending: save.isPending,
    // 他の画面で先に保存されていたら、こちらの内容は上書きせずに知らせる。
    saveErrorMessage: save.isError
      ? (saveErrorMessages.get(errorCode(save.error)) ?? "保存に失敗しました")
      : null,
    submit: save.mutate,
  };
};
