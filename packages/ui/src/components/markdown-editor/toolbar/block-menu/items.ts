import { BLOCK_MENU_IDS, blockLabel } from "../block-type";

export const BLOCK_MENU_ITEMS = BLOCK_MENU_IDS.map((id) => ({
  id,
  label: blockLabel(id),
}));
