import type { Editor } from "@tiptap/react";

import type { BlockMenuId } from "../block-type";

const BLOCK_COMMANDS: Record<BlockMenuId, (editor: Editor) => void> = {
  h1: (editor) => {
    editor.chain().setHeading({ level: 1 }).run();
  },
  h2: (editor) => {
    editor.chain().setHeading({ level: 2 }).run();
  },
  h3: (editor) => {
    editor.chain().setHeading({ level: 3 }).run();
  },
  paragraph: (editor) => {
    editor.chain().setParagraph().run();
  },
};

const BLOCK_COMMAND_BY_ID = new Map<string, (editor: Editor) => void>(
  Object.entries(BLOCK_COMMANDS)
);

export const runBlockMenuAction = (editor: Editor, key: string): void => {
  BLOCK_COMMAND_BY_ID.get(key)?.(editor);
};
