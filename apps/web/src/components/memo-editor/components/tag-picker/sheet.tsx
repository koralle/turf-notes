import { Plus } from "lucide-react";
import { Button, Heading } from "react-aria-components";
import {
  Sheet,
  SheetBackdrop,
  SheetContent,
  SheetOverlay,
  SheetTrigger,
} from "react-aria-components/Sheet";

import type { TagPickerProps } from ".";
import { TagPicker } from ".";
import {
  backdrop,
  doneButton,
  sheet,
  sheetContent,
  title,
  trigger,
} from "./styles";

/** モバイル。下から出し、スワイプか「完了」で閉じる。 */
export const TagPickerSheet = (
  props: TagPickerProps & { triggerId: string }
) => (
  <SheetTrigger>
    <Button aria-label="タグを追加" className={trigger} id={props.triggerId}>
      <Plus aria-hidden="true" size={12} />
      タグ
    </Button>
    <SheetOverlay position="bottom">
      <SheetBackdrop className={backdrop} />
      <Sheet className={sheet}>
        <SheetContent className={sheetContent}>
          <Heading className={title} slot="title">
            タグを追加
          </Heading>
          <TagPicker {...props} />
          <Button className={doneButton} slot="close">
            完了
          </Button>
        </SheetContent>
      </Sheet>
    </SheetOverlay>
  </SheetTrigger>
);
