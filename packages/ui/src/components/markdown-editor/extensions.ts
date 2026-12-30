import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";
import {
  Decoration,
  Extension,
  isProseMirrorCellSelection,
} from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";

/** 現行の閲覧側（markdown-it の breaks: true）に合わせ、単一改行を改行として扱う。 */
export const markdownEditorMarkedOptions = { breaks: true } as const;

const TABLE_CELL_TYPES = new Set(["tableCell", "tableHeader"]);

/** カーソルがある表セルへ `.activeCell` を付け、セル選択（.selectedCell）と区別する。 */
const ActiveTableCell = Extension.create({
  name: "activeTableCell",
  addDecorations() {
    return {
      create: ({ state }) => {
        const { selection } = state;

        if (isProseMirrorCellSelection(selection)) {
          return [];
        }

        const { $from } = selection;

        for (let { depth } = $from; depth > 0; depth -= 1) {
          const node = $from.node(depth);

          if (!TABLE_CELL_TYPES.has(node.type.name)) {
            continue;
          }

          const from = $from.before(depth);

          return [
            Decoration.Node(from, from + node.nodeSize, {
              class: "activeCell",
            }),
          ];
        }

        return [];
      },
      shouldUpdate: ({ tr }) => tr.docChanged || tr.selectionSet,
      update: "document",
    };
  },
});

/**
 * エディタの拡張構成。表は既存メモで使われているので TableKit を入れ、
 * タスクリストは要件外なので入れない。
 * underline は閲覧側（html: false）でタグ文字になるので使わない。
 * placeholder の文言は `.ProseMirror` の data-placeholder から CSS で描く。
 */
export const markdownEditorExtensions = [
  StarterKit.configure({
    // 編集中にリンクを押しても画面遷移させない（カーソルを置く）。
    link: { defaultProtocol: "https", openOnClick: false },
    underline: false,
  }),
  Markdown.configure({ markedOptions: markdownEditorMarkedOptions }),
  TableKit.configure({
    table: { resizable: false },
  }),
  Placeholder.configure({ placeholder: "" }),
  ActiveTableCell,
];
