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

export const commandDisabled = (locked: boolean, canRun: boolean): boolean =>
  locked || !canRun;
