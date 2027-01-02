import type { Editor } from "@tiptap/react";

import type { LinkEditorState } from "./types";

export const applyLinkToSelection = (
  editor: Editor,
  state: LinkEditorState,
  url: string
): void => {
  if (state.range.from === state.range.to) {
    editor
      .chain()
      .setTextSelection(state.range)
      .insertContent({
        marks: [{ attrs: { href: url }, type: "link" }],
        text: url,
        type: "text",
      })
      .focus(undefined, { scrollIntoView: false })
      .run();

    return;
  }

  editor
    .chain()
    .setTextSelection(state.range)
    .setLink({ href: url })
    .setTextSelection(state.selection)
    .focus(undefined, { scrollIntoView: false })
    .run();
};

export const removeLinkFromSelection = (
  editor: Editor,
  state: LinkEditorState
): boolean => {
  const linkType = editor.schema.marks["link"];

  if (!linkType) {
    return false;
  }

  editor.commands.setTextSelection(state.range);
  editor.view.dispatch(
    editor.state.tr.removeMark(state.range.from, state.range.to, linkType)
  );
  editor.commands.setTextSelection(state.selection);
  editor.commands.focus(undefined, { scrollIntoView: false });

  return true;
};
