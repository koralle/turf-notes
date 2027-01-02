import type { TableMenuActionId } from "../../table/table-actions";
import type { BooleanToolbarKey } from "../toolbar-state";

export interface TableMenuItem {
  readonly disabledKey: BooleanToolbarKey;
  readonly id: TableMenuActionId;
  readonly label: string;
}

export const TABLE_MENU_ITEMS = [
  {
    id: "add-row-before",
    label: "行を上に追加",
    disabledKey: "canAddRowBefore",
  },
  { id: "add-row-after", label: "行を下に追加", disabledKey: "canAddRowAfter" },
  { id: "delete-row", label: "行を削除", disabledKey: "canDeleteRow" },
  {
    id: "add-column-before",
    label: "列を左に追加",
    disabledKey: "canAddColumnBefore",
  },
  {
    id: "add-column-after",
    label: "列を右に追加",
    disabledKey: "canAddColumnAfter",
  },
  { id: "delete-column", label: "列を削除", disabledKey: "canDeleteColumn" },
] as const satisfies readonly TableMenuItem[];
