import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import { ConfirmDialog, TagEditDialog } from "@turf-notes/ui";
import type { TagEditValue } from "@turf-notes/ui";
import { Trash2 } from "lucide-react";

import { client, errorCode, orpc } from "../../rpc/client";

/**
 * タグの編集・削除ダイアログ2つと、それぞれの mutation。
 * 呼び出し側はどちらか一方でも開いている間だけ載せ（閉じたら外す）、
 * 開閉の状態だけを持つ。外すことで前回の失敗表示も持ち越さない。
 * 保存・削除のあとはタグ一覧と、タグ名を映すメモ側の両方を読み直す。
 */
export const TagDialogs = ({
  deleteOpen,
  editOpen,
  onDeleteOpenChange,
  onDeleted,
  onEditOpenChange,
  tag,
}: {
  deleteOpen: boolean;
  editOpen: boolean;
  onDeleteOpenChange: (open: boolean) => void;
  /** 削除できたあと。詳細画面は一覧へ戻るために使う。 */
  onDeleted?: (() => void) | undefined;
  onEditOpenChange: (open: boolean) => void;
  tag: TagWithCount;
}) => {
  const queryClient = useQueryClient();

  const invalidateTagViews = async () => {
    await queryClient.invalidateQueries({ queryKey: orpc.tags.key() });
    // メモの一覧・詳細はタグ名を映している。
    await queryClient.invalidateQueries({ queryKey: orpc.memos.key() });
  };

  const update = useMutation({
    mutationFn: async (value: TagEditValue) =>
      await client.tags.update({ id: tag.id, ...value }),
    onSuccess: async () => {
      onEditOpenChange(false);
      await invalidateTagViews();
    },
  });

  const remove = useMutation({
    mutationFn: async () => await client.tags.delete({ id: tag.id }),
    onSuccess: async () => {
      onDeleteOpenChange(false);
      await invalidateTagViews();
      onDeleted?.();
    },
  });

  // Transition 内で reject させない。理由は mutation.error から下で出す。
  const updateAction = async (value: TagEditValue) => {
    try {
      await update.mutateAsync(value);
    } catch {
      // mutation.error が理由を持つ。
    }
  };

  const deleteAction = async () => {
    try {
      await remove.mutateAsync();
    } catch {
      // mutation.error が理由を持つ。
    }
  };

  let updateError: string | null = null;
  let updateNameError: string | null = null;

  if (update.isError && errorCode(update.error) === "tag-name-conflict") {
    // 名前の重複は名前欄の問題として欄に出す。欄以外（通信など）は箱で出す。
    updateNameError =
      "同じ名前のタグがすでにあります。別の名前に変えてください。";
  } else if (update.isError) {
    updateError = "保存に失敗しました。もう一度お試しください。";
  }

  const deleteDescription =
    tag.memoCount > 0
      ? `「${tag.name}」が付いたメモは${tag.memoCount}件あります。タグを削除してもメモ自体は残りますが、タグ付けは外れます。この操作は取り消せません。`
      : `「${tag.name}」を削除してもメモ自体は残ります。この操作は取り消せません。`;

  return (
    <>
      <TagEditDialog
        action={updateAction}
        error={updateError}
        isOpen={editOpen}
        nameError={updateNameError}
        onOpenChange={onEditOpenChange}
        tag={tag}
      />
      <ConfirmDialog
        action={deleteAction}
        confirmLabel="削除"
        description={deleteDescription}
        error={
          remove.isError ? "削除に失敗しました。もう一度お試しください。" : null
        }
        icon={<Trash2 aria-hidden="true" size={18} />}
        isOpen={deleteOpen}
        onOpenChange={onDeleteOpenChange}
        title={`「${tag.name}」を削除しますか？`}
        variant="danger"
      />
    </>
  );
};
