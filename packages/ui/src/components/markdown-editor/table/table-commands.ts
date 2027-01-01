import type { Editor } from "@tiptap/react";

export const runTableContextAction = (editor: Editor, key: string): void => {
  if (key === "add-row-before") {
    editor.chain().addRowBefore().run();
  } else if (key === "add-row-after") {
    editor.chain().addRowAfter().run();
  } else if (key === "delete-row") {
    editor.chain().deleteRow().run();
  } else if (key === "add-column-before") {
    editor.chain().addColumnBefore().run();
  } else if (key === "add-column-after") {
    editor.chain().addColumnAfter().run();
  } else if (key === "delete-column") {
    editor.chain().deleteColumn().run();
  } else if (key === "header") {
    editor.chain().toggleHeaderRow().run();
  } else if (key === "delete-table") {
    editor.chain().deleteTable().run();
  }
};
