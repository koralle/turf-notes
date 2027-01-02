import type { ReadonlyDeep } from "type-fest";

import type { BlockType } from "./block-type";

export type ToolbarState = ReadonlyDeep<{
  blockType: BlockType;
  blockquote: boolean;
  bold: boolean;
  bulletList: boolean;
  canAddColumnAfter: boolean;
  canAddColumnBefore: boolean;
  canAddRowAfter: boolean;
  canAddRowBefore: boolean;
  canDeleteColumn: boolean;
  canDeleteRow: boolean;
  canDeleteTable: boolean;
  canRedo: boolean;
  canToggleHeader: boolean;
  canUndo: boolean;
  code: boolean;
  codeBlock: boolean;
  inTable: boolean;
  inTableHeader: boolean;
  italic: boolean;
  link: boolean;
  orderedList: boolean;
  strike: boolean;
}>;

export type BooleanToolbarKey = {
  [Key in keyof ToolbarState]-?: ToolbarState[Key] extends boolean
    ? Key
    : never;
}[keyof ToolbarState];

/** editor 生成前のツールバー表示。本文の段落で、すべての操作が無効。 */
export const defaultToolbarState: ToolbarState = {
  blockType: "paragraph",
  blockquote: false,
  bold: false,
  bulletList: false,
  canAddColumnAfter: false,
  canAddColumnBefore: false,
  canAddRowAfter: false,
  canAddRowBefore: false,
  canDeleteColumn: false,
  canDeleteRow: false,
  canDeleteTable: false,
  canRedo: false,
  canToggleHeader: false,
  canUndo: false,
  code: false,
  codeBlock: false,
  inTable: false,
  inTableHeader: false,
  italic: false,
  link: false,
  orderedList: false,
  strike: false,
};
