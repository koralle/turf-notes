import type { LinkRange } from "./types";

interface SelectionRestoreCommands {
  readonly focus: (
    position: undefined,
    options: { scrollIntoView: boolean }
  ) => void;
  readonly setTextSelection: (selection: LinkRange) => void;
}

export interface SelectionRestoreEditor {
  readonly commands: SelectionRestoreCommands;
}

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
