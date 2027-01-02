import type { Editor } from "@tiptap/react";

import type { LinkRange } from "./types";

export const restoreSelection = (
  editor: Editor,
  selection: LinkRange
): void => {
  editor.commands.setTextSelection({
    from: selection.from,
    to: selection.to,
  });
  editor.commands.focus(undefined, { scrollIntoView: false });
};
