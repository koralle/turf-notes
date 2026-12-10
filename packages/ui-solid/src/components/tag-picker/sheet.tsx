import { Drawer } from "@kobalte/core/drawer";
import { Plus } from "@lucide/solid";
import type { JSX } from "@solidjs/web";

import {
  backdrop,
  doneButton,
  sheet,
  sheetContent,
  title,
  trigger,
} from "./styles";

/** モバイル。下から出し、スワイプか「完了」で閉じる。 */
export const TagPickerSheet = (props: {
  /** 中身。一覧を持つ器はアプリ側が差し込む。 */
  children: JSX.Element;
  triggerId: string;
}) => (
  <Drawer>
    <Drawer.Trigger class={trigger} id={props.triggerId}>
      <Plus aria-hidden="true" size={12} />
      タグを追加
    </Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Overlay class={backdrop} />
      <Drawer.Content class={sheet}>
        <div class={sheetContent}>
          <Drawer.Title class={title}>タグを追加</Drawer.Title>
          {props.children}
          <Drawer.CloseButton aria-label="完了" class={doneButton}>
            完了
          </Drawer.CloseButton>
        </div>
      </Drawer.Content>
    </Drawer.Portal>
  </Drawer>
);
