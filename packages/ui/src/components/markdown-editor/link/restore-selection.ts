import type { Editor } from "@tiptap/react";

import type { LinkRange } from "./types";

export type SelectionRestoreEditor = Pick<Editor, "commands">;

export const restoreSelection = (
  editor: SelectionRestoreEditor,
  selection: LinkRange
): void => {
  editor.commands.setTextSelection({
    from: selection.from,
    to: selection.to,
  });
  editor.commands.focus(undefined, { scrollIntoView: false });
};
