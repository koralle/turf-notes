import { Suspense, lazy, useState } from "react";

import type { TagEditDialogProps } from "./dialog";

export type { TagEditValue } from "./dialog";

const TagEditDialogBody = lazy(async () => {
  const dialog = await import("./dialog");

  return { default: dialog.TagEditDialogBody };
});

/**
 * タグの名前と種類を編集するダイアログ。開閉は呼び出し側が持ち、
 * 値の初期化（開くたびに現在のタグへ戻す）・入力中の検証・変更の有無と、
 * 送信中の保留・閉じ防止だけをここで見る。
 * 送信に失敗したときは開いたまま理由を出せる（ConfirmDialog と同じ作り）。
 *
 * 実装は開くまで読み込まない（`./dialog`）。閉じるアニメーションのため、
 * 一度開いたらマウントは保つ。
 */
export const TagEditDialog = (props: TagEditDialogProps) => {
  const [shown, setShown] = useState(props.isOpen);

  if (props.isOpen && !shown) {
    setShown(true);
  }

  if (!shown) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <TagEditDialogBody {...props} />
    </Suspense>
  );
};
