import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";

import type { ToolbarState } from "../toolbar-state";
import { blockTypeOf } from "../toolbar-state";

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
