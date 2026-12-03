import { Plus, X } from "lucide-react";
import {
  Button,
  Dialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";

import type { TagPickerProps } from ".";
import { TagPicker } from ".";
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
 * どれもフォーカスはトリガーへ戻る（DialogTrigger が持つ）。
 */
export const TagPickerDialog = (
  props: TagPickerProps & { triggerId: string }
) => (
  <DialogTrigger>
    <Button aria-label="タグを追加" className={trigger} id={props.triggerId}>
      <Plus aria-hidden="true" size={12} />
      タグ
    </Button>
    {/* 背景クリックで閉じるのは isDismissable（既定は閉じない）。 */}
    <ModalOverlay className={overlay} isDismissable>
      <Modal className={panel}>
        <Dialog>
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
              <TagPicker {...props} />
              {/* Sheet と同じく、明示的な締めくくりを置く。 */}
              <Button className={doneButton} onPress={close}>
                完了
              </Button>
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  </DialogTrigger>
);
