import type { Editor } from "@tiptap/react";

import type { AllowedLinkUrl } from "./allowed-url";
import type { LinkEditorState, LinkRange } from "./types";

type LinkMarkType = NonNullable<Editor["schema"]["marks"][string]>;

interface LinkInsertContent {
  marks: { attrs: { href: AllowedLinkUrl }; type: "link" }[];
  text: AllowedLinkUrl;
  type: "text";
}

export interface LinkCommandChain {
  readonly focus: (
    position?: undefined,
    options?: { scrollIntoView: boolean }
  ) => LinkCommandChain;
  readonly insertContent: (content: LinkInsertContent) => LinkCommandChain;
  readonly run: () => boolean;
  readonly setLink: (attrs: { href: AllowedLinkUrl }) => LinkCommandChain;
  readonly setTextSelection: (range: LinkRange) => LinkCommandChain;
}

export interface LinkCommandEditor {
  readonly chain: () => LinkCommandChain;
}

interface LinkMutationCommands {
  readonly focus: (
    position: undefined,
    options: { scrollIntoView: boolean }
  ) => void;
  readonly setTextSelection: (selection: LinkRange) => void;
}

export interface LinkMutationEditor<TTransaction, TMark = LinkMarkType> {
  readonly commands: LinkMutationCommands;
  readonly schema: Readonly<{
    readonly marks: Readonly<Record<string, TMark | undefined>>;
  }>;
  readonly state: Readonly<{
    readonly tr: Readonly<{
      removeMark: (from: number, to: number, mark: TMark) => TTransaction;
    }>;
  }>;
  readonly view: Readonly<{
    readonly dispatch: (transaction: TTransaction) => void;
  }>;
}

export const applyLinkToSelection = (
  editor: LinkCommandEditor,
  state: LinkEditorState,
  url: AllowedLinkUrl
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

export const removeLinkFromSelection = <TTransaction, TMark>(
  editor: LinkMutationEditor<TTransaction, TMark>,
  state: LinkEditorState
): boolean => {
  const linkType = editor.schema.marks["link"];

  if (linkType === undefined) {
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
