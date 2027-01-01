import {
  Decoration,
  Extension,
  isProseMirrorCellSelection,
} from "@tiptap/react";

const TABLE_CELL_TYPES = new Set(["tableCell", "tableHeader"]);

/** カーソルがある表セルへ `.activeCell` を付け、セル選択（.selectedCell）と区別する。 */
export const ActiveTableCell = Extension.create({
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
