import type { Editor } from "@tiptap/react";

type BlockCommandType = "paragraph" | "h1" | "h2" | "h3";

const setBlockType = (editor: Editor, block: BlockCommandType): void => {
  if (block === "paragraph") {
    editor.chain().setParagraph().run();

    return;
  }

  if (block === "h1") {
    editor.chain().setHeading({ level: 1 }).run();
  } else if (block === "h2") {
    editor.chain().setHeading({ level: 2 }).run();
  } else {
    editor.chain().setHeading({ level: 3 }).run();
  }
};

export const runBlockMenuAction = (editor: Editor, key: string): void => {
  if (key === "paragraph") {
    setBlockType(editor, "paragraph");
  } else if (key === "h1") {
    setBlockType(editor, "h1");
  } else if (key === "h2") {
    setBlockType(editor, "h2");
  } else if (key === "h3") {
    setBlockType(editor, "h3");
  }
};
