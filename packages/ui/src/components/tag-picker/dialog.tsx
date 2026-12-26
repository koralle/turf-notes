import { Check, Plus, X } from "lucide-react";
import { startTransition } from "react";
import type { ReactNode, TransitionFunction } from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";

import {
  closeButton,
  dialogBody,
  doneButton,
  header,
  overlay,
  panel,
  title,
  trigger,
  triggerLabel,
} from "./styles";

/**
 * デスクトップ。画面の中央に出す。Esc・外側クリック・「閉じる」で閉じ、
 * どれもフォーカスはトリガーへ戻る（DialogTrigger が持つ）。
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
  onDone: TransitionFunction;
  /** 開閉が変わるとき呼ばれる。 */
  onOpenChange: (open: boolean) => void;
  triggerId: string;
}) => (
  <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
    <Button className={trigger} id={triggerId}>
      <Plus aria-hidden="true" size={12} />
      <span className={triggerLabel}>タグを追加</span>
    </Button>
    {/* 背景クリックで閉じるのは isDismissable（既定は閉じない）。 */}
    <ModalOverlay className={overlay} isDismissable>
      <Modal className={panel}>
        <Dialog className={dialogBody}>
          {({ close }) => (
            <>
              <div className={header}>
                <Heading className={title} slot="title">
                  タグを追加
                </Heading>
                <Button
                  aria-label="閉じる"
                  className={closeButton}
                  onPress={close}
                >
                  <X aria-hidden="true" size={16} />
                </Button>
              </div>
              {children}
              {/* 明示的な締めくくりを置く。 */}
              <Button
                className={doneButton}
                onPress={() => {
                  startTransition(onDone);
                  close();
                }}
              >
                <Check aria-hidden="true" size={16} />
                完了
              </Button>
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  </DialogTrigger>
);
