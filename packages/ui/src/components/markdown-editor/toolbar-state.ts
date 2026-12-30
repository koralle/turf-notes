import { useEditorState } from "@tiptap/react";
import type { Editor } from "@tiptap/react";

export type BlockType = "h1" | "h2" | "h3" | "heading" | "paragraph";

export interface ToolbarState {
  blockType: BlockType;
  blockquote: boolean;
  bold: boolean;
  bulletList: boolean;
  canAddColumn: boolean;
  canAddColumnAfter: boolean;
  canAddColumnBefore: boolean;
  canAddRow: boolean;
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
  heading2: boolean;
  inTable: boolean;
  inTableHeader: boolean;
  italic: boolean;
  link: boolean;
  orderedList: boolean;
  strike: boolean;
}

export const blockLabel = (blockType: BlockType): string => {
  if (blockType === "paragraph") {
    return "本文";
  }

  if (blockType === "heading") {
    return "見出し";
  }

  return `見出し${blockType.slice(1)}`;
};

export const blockMenuId = (
  blockType: BlockType
): "paragraph" | "h1" | "h2" | "h3" | null =>
  blockType === "heading" ? null : blockType;

export const moreItemChecked = (state: ToolbarState, id: string): boolean => {
  if (id === "strike") {
    return state.strike;
  }

  if (id === "codeBlock") {
    return state.codeBlock;
  }

  return false;
};

const blockTypeOf = (editor: Editor): BlockType => {
  if (editor.isActive("heading", { level: 1 })) {
    return "h1";
  }

  if (editor.isActive("heading", { level: 2 })) {
    return "h2";
  }

  if (editor.isActive("heading", { level: 3 })) {
    return "h3";
  }

  if (editor.isActive("heading")) {
    return "heading";
  }

  return "paragraph";
};

/**
 * ツールバーの表示状態。shouldRerenderOnTransaction: false の editor では
 * render 中に isActive() を読むと更新されないので、プリミティブ値のオブジェクトを
 * 1 回の useEditorState で購読する（Tiptap 既定の deep equal で必要なときだけ再描画）。
 */
export const useToolbarState = (editor: Editor): ToolbarState =>
  useEditorState({
    editor,
    selector: ({ editor: current }): ToolbarState => ({
      blockType: blockTypeOf(current),
      blockquote: current.isActive("blockquote"),
      bold: current.isActive("bold"),
      bulletList: current.isActive("bulletList"),
      canAddColumn: current.can().addColumnAfter(),
      canAddColumnAfter: current.can().addColumnAfter(),
      canAddColumnBefore: current.can().addColumnBefore(),
      canAddRow: current.can().addRowAfter(),
      canAddRowAfter: current.can().addRowAfter(),
      canAddRowBefore: current.can().addRowBefore(),
      canDeleteColumn: current.can().deleteColumn(),
      canDeleteRow: current.can().deleteRow(),
      canDeleteTable: current.can().deleteTable(),
      canRedo: current.can().redo(),
      canToggleHeader: current.can().toggleHeaderRow(),
      canUndo: current.can().undo(),
      code: current.isActive("code"),
      codeBlock: current.isActive("codeBlock"),
      heading2: current.isActive("heading", { level: 2 }),
      inTable: current.isActive("table"),
      inTableHeader: current.isActive("tableHeader"),
      italic: current.isActive("italic"),
      link: current.isActive("link"),
      orderedList: current.isActive("orderedList"),
      strike: current.isActive("strike"),
    }),
  });
