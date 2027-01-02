import type { Editor } from "@tiptap/react";

import type { TableContextAction } from "./table-actions";

const TABLE_COMMANDS: Record<TableContextAction, (editor: Editor) => void> = {
  "add-column-after": (editor) => {
    editor.chain().addColumnAfter().run();
  },
  "add-column-before": (editor) => {
    editor.chain().addColumnBefore().run();
  },
  "add-row-after": (editor) => {
    editor.chain().addRowAfter().run();
  },
  "add-row-before": (editor) => {
    editor.chain().addRowBefore().run();
  },
  "delete-column": (editor) => {
    editor.chain().deleteColumn().run();
  },
  "delete-row": (editor) => {
    editor.chain().deleteRow().run();
  },
  "delete-table": (editor) => {
    editor.chain().deleteTable().run();
  },
  header: (editor) => {
    editor.chain().toggleHeaderRow().run();
  },
};

const TABLE_COMMAND_BY_ID = new Map<string, (editor: Editor) => void>(
  Object.entries(TABLE_COMMANDS)
);

export const runTableContextAction = (editor: Editor, key: string): void => {
  TABLE_COMMAND_BY_ID.get(key)?.(editor);
};
