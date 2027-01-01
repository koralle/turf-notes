import type { Editor } from "@tiptap/react";

export const isToolbarLocked = (
  editor: Editor,
  disabled: boolean,
  isComposing: boolean
): boolean =>
  disabled || isComposing || editor.view.composing || !editor.isEditable;

export const runEditorCommand = (
  editor: Editor,
  disabled: boolean,
  isComposing: boolean,
  command: () => void
): void => {
  if (isToolbarLocked(editor, disabled, isComposing)) {
    return;
  }

  command();
};

type BlockType = "paragraph" | "h1" | "h2" | "h3";

export const commandDisabled = (locked: boolean, canRun: boolean): boolean =>
  locked || !canRun;

const setBlockType = (editor: Editor, block: BlockType): void => {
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
