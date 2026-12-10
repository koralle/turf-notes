import { Dialog } from "@kobalte/core/dialog";
import { Plus, X } from "@lucide/solid";
import type { JSX } from "@solidjs/web";

import {
  closeButton,
  doneButton,
  header,
  overlay,
  panel,
  title,
  trigger,
} from "./styles";

/**
 * デスクトップ。画面の中央に出す。Esc・外側クリック・「閉じる」で閉じ、
 * どれもフォーカスはトリガーへ戻る（Dialog が持つ）。
 */
export const TagPickerDialog = (props: {
  /** 中身。一覧を持つ器はアプリ側が差し込む。 */
  children: JSX.Element;
  triggerId: string;
}) => (
  <Dialog>
    <Dialog.Trigger class={trigger} id={props.triggerId}>
      <Plus aria-hidden="true" size={12} />
      タグを追加
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay class={overlay} />
      <Dialog.Content class={panel}>
        <div class={header}>
          <Dialog.Title class={title}>タグを追加</Dialog.Title>
          <Dialog.CloseButton aria-label="閉じる" class={closeButton}>
            <X aria-hidden="true" size={16} />
          </Dialog.CloseButton>
        </div>
        {props.children}
        {/* Sheet と同じく、明示的な締めくくりを置く。 */}
        <Dialog.CloseButton class={doneButton}>完了</Dialog.CloseButton>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog>
);
