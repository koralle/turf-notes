import { Suspense, lazy, useState } from "react";

import type { ConfirmDialogProps } from "./dialog";

export type { ConfirmDialogProps } from "./dialog";

const ConfirmDialogBody = lazy(async () => {
  const dialog = await import("./dialog");

  return { default: dialog.ConfirmDialogBody };
});

/**
 * 取り消し前提の二択確認。開閉は呼び出し側が持ち、確定しても閉じるかどうかは
 * 呼び出し側がした action の結果で決める（失敗時は開いたまま理由を出せる）。
 * 送信中の保留・閉じ防止（Escape / overlay）はダイアログ自身が持つ。
 * 初期フォーカスは安全側のキャンセルに置く（DiscardBar と同じ）。
 *
 * 実装は開くまで読み込まない（`./dialog`）。閉じるアニメーションのため、
 * 一度開いたらマウントは保つ。
 */
export const ConfirmDialog = (props: ConfirmDialogProps) => {
  const [shown, setShown] = useState(props.isOpen);

  if (props.isOpen && !shown) {
    setShown(true);
  }

  if (!shown) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <ConfirmDialogBody {...props} />
    </Suspense>
  );
};
