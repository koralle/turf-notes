export type EditorLifecycle = Readonly<{
  isDestroyed: boolean;
}>;

export type EditableEditor = Readonly<{
  isDestroyed: boolean;
  isEditable: boolean;
  view: Readonly<{ composing: boolean }>;
}>;

export const isEditorAlive = <T extends EditorLifecycle>(
  editor: T | null
): editor is T => editor !== null && !editor.isDestroyed;

export const isEditorEditable = <T extends EditableEditor>(
  editor: T | null
): editor is T =>
  isEditorAlive(editor) && editor.isEditable && !editor.view.composing;
