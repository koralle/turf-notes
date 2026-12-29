import { Plus } from "lucide-react";
import { Suspense, lazy, useState } from "react";
import type { ReactNode } from "react";
import { Button, DialogTrigger } from "react-aria-components";

import { trigger, triggerLabel } from "./styles";

const TagPickerDialogBody = lazy(async () => {
  const body = await import("./dialog-body");

  return { default: body.TagPickerDialogBody };
});

/**
 * デスクトップ。画面の中央に出す。Esc・外側クリック・「閉じる」で閉じ、
 * どれもフォーカスはトリガーへ戻る（DialogTrigger が持つ）。
 *
 * 実装は開くまで読み込まない（`./dialog-body`）。閉じるアニメーションのため、
 * 一度開いたらマウントは保つ。
 */
export const TagPickerDialog = ({
  children,
  isOpen,
  onDone,
  onOpenChange,
  triggerId,
}: {
  /** 中身。一覧を持つ器はアプリ側が差し込む。 */
  children: ReactNode;
  /** 開閉は外から持つ（下書きの確定と破棄を呼び出し側が決める）。 */
  isOpen: boolean;
  /** 「完了」押下時に、閉じる前に呼ばれる（確定処理用）。 */
  onDone: () => void;
  /** 開閉が変わるとき呼ばれる。 */
  onOpenChange: (open: boolean) => void;
  triggerId: string;
}) => {
  const [shown, setShown] = useState(isOpen);

  if (isOpen && !shown) {
    setShown(true);
  }

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      <Button className={trigger} id={triggerId}>
        <Plus aria-hidden="true" size={12} />
        <span className={triggerLabel}>タグを追加</span>
      </Button>
      {shown ? (
        <Suspense fallback={null}>
          <TagPickerDialogBody onDone={onDone}>{children}</TagPickerDialogBody>
        </Suspense>
      ) : null}
    </DialogTrigger>
  );
};
