import type { LinkLookupEditor } from "./find-link";
import { findLinkAt } from "./find-link";
import type { LinkEditorState, LinkPillState } from "./types";

export const linkEditorStateForSelection = (
  editor: LinkLookupEditor
): LinkEditorState => {
  const { doc, selection } = editor.state;
  const selectionRange = { from: selection.from, to: selection.to };
  let range = selectionRange;
  let existing = false;
  let href = "";
  const info = findLinkAt(editor, selection.from);

  if (
    info &&
    (selection.empty ||
      (info.from <= selection.from && info.to >= selection.to))
  ) {
    range = { from: info.from, to: info.to };
    existing = true;
    ({ href } = info);
  }

  return {
    existing,
    href,
    range,
    savedDoc: doc,
    selection: selectionRange,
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
