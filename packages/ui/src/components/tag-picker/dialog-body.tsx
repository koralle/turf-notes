import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import {
  Button,
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import { cx } from "styled-system/css";

import { buttonClass } from "../button";
import {
  closeButton,
  dialogBody,
  doneButton,
  header,
  overlay,
  panel,
  title,
} from "./styles";

/** デスクトップのタグ追加ダイアログの中身。開閉とトリガーは `./dialog` が持つ。 */
export const TagPickerDialogBody = ({
  children,
  onDone,
}: {
  /** 中身。一覧を持つ器はアプリ側が差し込む。 */
  children: ReactNode;
  /** 「完了」押下時に、閉じる前に呼ばれる（確定処理用）。 */
  onDone: () => void;
}) => (
  // 背景クリックで閉じるのは isDismissable（既定は閉じない）。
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
              className={cx(
                buttonClass({ size: "lg", variant: "primary" }),
                doneButton
              )}
              onPress={() => {
                onDone();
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
);
