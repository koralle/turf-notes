import { Check, Plus, X } from "lucide-react";
import type { ReactNode } from "react";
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
  /** 制御すると開閉を外から持てる。省略時は RAC の内部状態。 */
  isOpen?: boolean | undefined;
  /** 「完了」押下時に、閉じる前に呼ばれる（確定処理用）。 */
  onDone?: (() => void) | undefined;
  /** 開閉が変わるとき呼ばれる。 */
  onOpenChange?: ((open: boolean) => void) | undefined;
  triggerId: string;
}) => (
  <DialogTrigger
    {...(isOpen === undefined ? {} : { isOpen })}
    {...(onOpenChange === undefined ? {} : { onOpenChange })}
  >
    <Button className={trigger} id={triggerId}>
      <Plus aria-hidden="true" size={12} strokeWidth={3} />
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
              {/* Sheet と同じく、明示的な締めくくりを置く。 */}
              <Button
                className={doneButton}
                onPress={() => {
                  onDone?.();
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
