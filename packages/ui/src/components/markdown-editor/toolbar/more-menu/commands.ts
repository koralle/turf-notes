import type { Editor } from "@tiptap/react";

export const runMoreMenuAction = (editor: Editor, key: string): void => {
  if (key === "italic") {
    editor.chain().toggleItalic().run();
  } else if (key === "strike") {
    editor.chain().toggleStrike().run();
  } else if (key === "codeBlock") {
    editor.chain().toggleCodeBlock().run();
  } else if (key === "hr") {
    editor.chain().setHorizontalRule().run();
  } else if (key === "table") {
    editor.chain().insertTable({ cols: 3, rows: 4, withHeaderRow: true }).run();
  } else if (key === "orderedList") {
    editor.chain().toggleOrderedList().run();
  } else if (key === "blockquote") {
    editor.chain().toggleBlockquote().run();
  } else if (key === "inlineCode") {
    editor.chain().toggleCode().run();
  }
};
