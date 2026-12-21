import { Check, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Button, Heading } from "react-aria-components";
import {
  Sheet,
  SheetBackdrop,
  SheetContent,
  SheetOverlay,
  SheetTrigger,
} from "react-aria-components/Sheet";

import {
  backdrop,
  doneButton,
  sheet,
  sheetContent,
  title,
  trigger,
  triggerLabel,
} from "./styles";

/** モバイル。下から出し、スワイプか「完了」で閉じる。 */
export const TagPickerSheet = ({
  children,
  triggerId,
}: {
  /** 中身。一覧を持つ器はアプリ側が差し込む。 */
  children: ReactNode;
  triggerId: string;
}) => (
  <SheetTrigger>
    <Button className={trigger} id={triggerId}>
      <Plus aria-hidden="true" size={12} strokeWidth={3} />
      <span className={triggerLabel}>タグを追加</span>
    </Button>
    <SheetOverlay position="bottom">
      <SheetBackdrop className={backdrop} />
      <Sheet className={sheet}>
        <SheetContent className={sheetContent}>
          <Heading className={title} slot="title">
            タグを追加
          </Heading>
          {children}
          <Button className={doneButton} slot="close">
            <Check aria-hidden="true" size={16} />
            完了
          </Button>
        </SheetContent>
      </Sheet>
    </SheetOverlay>
  </SheetTrigger>
);
