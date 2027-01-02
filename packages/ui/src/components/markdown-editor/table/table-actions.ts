const TABLE_MENU_ACTION_IDS = [
  "add-row-before",
  "add-row-after",
  "delete-row",
  "add-column-before",
  "add-column-after",
  "delete-column",
] as const;

export type TableMenuActionId = (typeof TABLE_MENU_ACTION_IDS)[number];

export type TableContextAction = TableMenuActionId | "header" | "delete-table";
