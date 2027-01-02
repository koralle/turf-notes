const MORE_MENU_IDS = [
  "italic",
  "orderedList",
  "blockquote",
  "inlineCode",
  "strike",
  "codeBlock",
  "hr",
  "table",
] as const;

export type MoreMenuId = (typeof MORE_MENU_IDS)[number];

const MORE_MENU_LABELS = {
  blockquote: "引用",
  codeBlock: "コードブロック",
  hr: "区切り線",
  inlineCode: "インラインコード",
  italic: "斜体",
  orderedList: "番号付きリスト",
  strike: "取り消し線",
  table: "表を挿入",
} as const satisfies Record<MoreMenuId, string>;

export interface MoreMenuItem {
  readonly id: MoreMenuId;
  readonly label: string;
}

export const MORE_MENU_ITEMS: readonly MoreMenuItem[] = MORE_MENU_IDS.map(
  (id) => ({
    id,
    label: MORE_MENU_LABELS[id],
  })
);
