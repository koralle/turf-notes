import type { TableContextAction } from "./table-actions";

export interface TableCommandChain {
  readonly addColumnAfter: () => TableCommandChain;
  readonly addColumnBefore: () => TableCommandChain;
  readonly addRowAfter: () => TableCommandChain;
  readonly addRowBefore: () => TableCommandChain;
  readonly deleteColumn: () => TableCommandChain;
  readonly deleteRow: () => TableCommandChain;
  readonly deleteTable: () => TableCommandChain;
  readonly run: () => boolean;
  readonly toggleHeaderRow: () => TableCommandChain;
}

export interface TableCommandEditor {
  readonly chain: () => TableCommandChain;
}

const TABLE_COMMANDS: Record<
  TableContextAction,
  (editor: TableCommandEditor) => void
> = {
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

const TABLE_COMMAND_BY_ID = new Map<
  string,
  (editor: TableCommandEditor) => void
>(Object.entries(TABLE_COMMANDS));

export const runTableContextAction = (
  editor: TableCommandEditor,
  key: string
): void => {
  TABLE_COMMAND_BY_ID.get(key)?.(editor);
};
