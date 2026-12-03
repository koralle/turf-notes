import { Plus } from "lucide-react";
import {
  Button,
  Dialog,
  DialogTrigger,
  Modal,
  ModalOverlay,
} from "react-aria-components";

import type { TagPickerProps } from ".";
import { TagPicker } from ".";
import { overlay, panel, trigger } from "./styles";

/** デスクトップ。画面の中央に出す。Esc と外側クリックで閉じ、フォーカスはトリガーへ戻る。 */
export const TagPickerDialog = (
  props: TagPickerProps & { triggerId: string }
) => (
  <DialogTrigger>
    <Button aria-label="タグを追加" className={trigger} id={props.triggerId}>
      <Plus aria-hidden="true" size={12} />
      タグ
    </Button>
    <ModalOverlay className={overlay}>
      <Modal className={panel}>
        <Dialog aria-label="タグ">
          <TagPicker {...props} />
        </Dialog>
      </Modal>
    </ModalOverlay>
  </DialogTrigger>
);
