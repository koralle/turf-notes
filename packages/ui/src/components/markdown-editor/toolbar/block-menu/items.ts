import { BLOCK_MENU_IDS, blockLabel } from "../block-type";
import type { BlockMenuId } from "../block-type";

export interface BlockMenuItem {
  readonly id: BlockMenuId;
  readonly label: string;
}

export const BLOCK_MENU_ITEMS: readonly BlockMenuItem[] = BLOCK_MENU_IDS.map(
  (id) => ({
    id,
    label: blockLabel(id),
  })
);
