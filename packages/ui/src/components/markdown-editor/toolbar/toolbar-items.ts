const isApplePlatform =
  typeof navigator !== "undefined" &&
  /mac|iphone|ipad|ipod/iu.test(navigator.platform || navigator.userAgent);

/** ショートカット表記の修飾キー。Ctrl 環境では Ctrl+ に読み替える。 */
export const mod = isApplePlatform ? "⌘" : "Ctrl+";

export const shifted = (key: string): string =>
  isApplePlatform ? `⌘⇧${key}` : `Ctrl+Shift+${key}`;

export const BLOCK_MENU_ITEMS = [
  { id: "paragraph", label: "本文" },
  { id: "h1", label: "見出し1" },
  { id: "h2", label: "見出し2" },
  { id: "h3", label: "見出し3" },
] as const;

export const MORE_MENU_ITEMS = [
  { id: "italic", label: "斜体" },
  { id: "orderedList", label: "番号付きリスト" },
  { id: "blockquote", label: "引用" },
  { id: "inlineCode", label: "インラインコード" },
  { id: "strike", label: "取り消し線" },
  { id: "codeBlock", label: "コードブロック" },
  { id: "hr", label: "区切り線" },
  { id: "table", label: "表を挿入" },
] as const;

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
] as const;
