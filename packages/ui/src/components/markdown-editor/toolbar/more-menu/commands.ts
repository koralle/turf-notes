import type { Editor } from "@tiptap/react";

import type { MoreMenuId } from "./items";

const MORE_MENU_COMMANDS: Record<MoreMenuId, (editor: Editor) => void> = {
  blockquote: (editor) => {
    editor.chain().toggleBlockquote().run();
  },
  codeBlock: (editor) => {
    editor.chain().toggleCodeBlock().run();
  },
  hr: (editor) => {
    editor.chain().setHorizontalRule().run();
  },
  inlineCode: (editor) => {
    editor.chain().toggleCode().run();
  },
  italic: (editor) => {
    editor.chain().toggleItalic().run();
  },
  orderedList: (editor) => {
    editor.chain().toggleOrderedList().run();
  },
  strike: (editor) => {
    editor.chain().toggleStrike().run();
  },
  table: (editor) => {
    editor.chain().insertTable({ cols: 3, rows: 4, withHeaderRow: true }).run();
  },
};

const MORE_MENU_COMMAND_BY_ID = new Map<string, (editor: Editor) => void>(
  Object.entries(MORE_MENU_COMMANDS)
);

export const runMoreMenuAction = (editor: Editor, key: string): void => {
  MORE_MENU_COMMAND_BY_ID.get(key)?.(editor);
};
