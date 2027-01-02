import type { LinkLookupEditor } from "./find-link";
import { findLinkAt } from "./find-link";
import type { LinkEditorState, LinkInfo, LinkRange } from "./types";

type SelectionLike = Readonly<{
  empty: boolean;
  from: number;
  to: number;
}>;

export type SelectionLinkTarget = Readonly<{
  existing: boolean;
  href: string;
  range: LinkRange;
}>;

type LinkBarTarget = Readonly<{
  from: number;
  href: string;
  to: number;
}>;

type SavedDocument = LinkEditorState["savedDoc"];

const linkCoversSelection = (
  info: LinkInfo | null,
  selection: SelectionLike
): info is LinkInfo =>
  info !== null &&
  (selection.empty || (info.from <= selection.from && info.to >= selection.to));

export const linkTargetForSelection = (
  selection: SelectionLike,
  info: LinkInfo | null
): SelectionLinkTarget => {
  const selectionRange = { from: selection.from, to: selection.to };

  return linkCoversSelection(info, selection)
    ? {
        existing: true,
        href: info.href,
        range: { from: info.from, to: info.to },
      }
    : { existing: false, href: "", range: selectionRange };
};

export const linkEditorStateForSelectionTarget = (
  selection: SelectionLike,
  info: LinkInfo | null,
  doc: SavedDocument
): LinkEditorState => ({
  ...linkTargetForSelection(selection, info),
  savedDoc: doc,
  selection: { from: selection.from, to: selection.to },
});

export const linkEditorStateForBarTarget = (
  selection: SelectionLike,
  doc: SavedDocument,
  bar: LinkBarTarget
): LinkEditorState => ({
  existing: true,
  href: bar.href,
  range: { from: bar.from, to: bar.to },
  savedDoc: doc,
  selection: { from: selection.from, to: selection.to },
});

export const linkEditorStateForSelection = (
  editor: LinkLookupEditor
): LinkEditorState =>
  linkEditorStateForSelectionTarget(
    editor.state.selection,
    findLinkAt(editor, editor.state.selection.from),
    editor.state.doc
  );

export const linkEditorStateForBar = (
  editor: LinkLookupEditor,
  bar: LinkBarTarget
): LinkEditorState =>
  linkEditorStateForBarTarget(editor.state.selection, editor.state.doc, bar);
