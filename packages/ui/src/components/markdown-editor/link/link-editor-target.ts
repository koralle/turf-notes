import type { LinkLookupEditor } from "./find-link";
import { findLinkAt } from "./find-link";
import type {
  LinkEditorState,
  LinkInfo,
  LinkPillState,
  LinkRange,
} from "./types";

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

export const linkEditorStateForSelection = (
  editor: LinkLookupEditor
): LinkEditorState => {
  const { doc, selection } = editor.state;

  return {
    ...linkTargetForSelection(selection, findLinkAt(editor, selection.from)),
    savedDoc: doc,
    selection: { from: selection.from, to: selection.to },
  };
};

export const linkEditorStateForBar = (
  editor: LinkLookupEditor,
  bar: LinkPillState
): LinkEditorState => {
  const { selection } = editor.state;

  return {
    existing: true,
    href: bar.href,
    range: { from: bar.from, to: bar.to },
    savedDoc: editor.state.doc,
    selection: { from: selection.from, to: selection.to },
  };
};
