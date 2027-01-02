export interface ToolbarGuardEditor {
  readonly isEditable: boolean;
  readonly view: Readonly<{ composing: boolean }>;
}

export const isToolbarLocked = (
  editor: ToolbarGuardEditor,
  disabled: boolean,
  isComposing: boolean
): boolean =>
  disabled || isComposing || editor.view.composing || !editor.isEditable;

export const runEditorCommand = (
  editor: ToolbarGuardEditor,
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
