import { Plus } from "lucide-react";
import { Button, Dialog, DialogTrigger, Popover } from "react-aria-components";

import type { TagPickerProps } from ".";
import { TagPicker } from ".";
import { popover, trigger } from "./styles";

/** デスクトップ。Esc と外側クリックで閉じ、フォーカスは DialogTrigger がトリガーへ戻す。 */
export const TagPickerPopover = (
  props: TagPickerProps & { triggerId: string }
) => (
  <DialogTrigger>
    <Button aria-label="タグを追加" className={trigger} id={props.triggerId}>
      <Plus aria-hidden="true" size={12} />
      タグ
    </Button>
    <Popover className={popover} offset={6} placement="bottom start">
      <Dialog aria-label="タグ">
        <TagPicker {...props} />
      </Dialog>
    </Popover>
  </DialogTrigger>
);
