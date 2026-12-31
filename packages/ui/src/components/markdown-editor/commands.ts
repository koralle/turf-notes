import type { Editor } from "@tiptap/react";

const ALLOWED_URL = /^(?:https?|mailto):/iu;
const HAS_SCHEME = /^[a-z][a-z\d+.-]*:/iu;

/** 入力値をリンク用の URL に整える。http / https / mailto 以外は null。 */
export const normalizeLinkUrl = (input: string): string | null => {
  const trimmed = input.trim();

  if (trimmed === "") {
    return null;
  }

  const url = HAS_SCHEME.test(trimmed) ? trimmed : `https://${trimmed}`;

  return ALLOWED_URL.test(url) ? url : null;
};

const isAllowedLinkUrl = (href: string): boolean => ALLOWED_URL.test(href);

export const openLinkUrl = (href: string): void => {
  if (!isAllowedLinkUrl(href)) {
    return;
  }

  // pi-lens-ignore: no-open-redirect -- http / https / mailto だけを上で通している
  window.open(href, "_blank", "noopener,noreferrer");
};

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
  if (key === "strike") {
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
