import { Plus, X } from "lucide-react";
import type { ReactNode } from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  Heading,
  Popover,
} from "react-aria-components";
import { css } from "styled-system/css";

import {
  closeButton,
  header,
  popoverPanel,
  title,
  trigger,
  triggerLabel,
} from "./styles";

const dialogBody = css({
  display: "flex",
  flexDirection: "column",
  minHeight: 0,
});

/**
 * 試作（案2・案3の殻）。トリガー直下に寄せて開く。
 * 付与は即時反映するので「完了」は置かず、Esc・外クリック・×で閉じる。
 */
export const TagPickerPopover = ({
  children,
  triggerId,
}: {
  /** 中身。一覧を持つ器はアプリ側が差し込む。 */
  children: ReactNode;
  triggerId: string;
}) => (
  <DialogTrigger>
    <Button className={trigger} id={triggerId}>
      <Plus aria-hidden="true" size={12} strokeWidth={3} />
      <span className={triggerLabel}>タグを追加</span>
    </Button>
    <Popover className={popoverPanel} offset={8} placement="bottom end">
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
          </>
        )}
      </Dialog>
    </Popover>
  </DialogTrigger>
);
