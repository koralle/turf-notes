import type { MoreMenuId } from "./items";

export interface MoreMenuCommandChain {
  readonly insertTable: (options: {
    cols: number;
    rows: number;
    withHeaderRow: boolean;
  }) => MoreMenuCommandChain;
  readonly run: () => boolean;
  readonly setHorizontalRule: () => MoreMenuCommandChain;
  readonly toggleBlockquote: () => MoreMenuCommandChain;
  readonly toggleCode: () => MoreMenuCommandChain;
  readonly toggleCodeBlock: () => MoreMenuCommandChain;
  readonly toggleItalic: () => MoreMenuCommandChain;
  readonly toggleOrderedList: () => MoreMenuCommandChain;
  readonly toggleStrike: () => MoreMenuCommandChain;
}

export interface MoreMenuCommandEditor {
  readonly chain: () => MoreMenuCommandChain;
}

const MORE_MENU_COMMANDS: Record<
  MoreMenuId,
  (editor: MoreMenuCommandEditor) => void
> = {
  blockquote: (editor) => {
    editor.chain().toggleBlockquote().run();
  },
  codeBlock: (editor) => {
    editor.chain().toggleCodeBlock().run();
  },
  hr: (editor) => {
    editor.chain().setHorizontalRule().run();
  },
  inlineCode: (editor) => {
    editor.chain().toggleCode().run();
  },
  italic: (editor) => {
    editor.chain().toggleItalic().run();
  },
  orderedList: (editor) => {
    editor.chain().toggleOrderedList().run();
  },
  strike: (editor) => {
    editor.chain().toggleStrike().run();
  },
  table: (editor) => {
    editor.chain().insertTable({ cols: 3, rows: 4, withHeaderRow: true }).run();
  },
};

const MORE_MENU_COMMAND_BY_ID = new Map<
  string,
  (editor: MoreMenuCommandEditor) => void
>(Object.entries(MORE_MENU_COMMANDS));

export const runMoreMenuAction = (
  editor: MoreMenuCommandEditor,
  key: string
): void => {
  MORE_MENU_COMMAND_BY_ID.get(key)?.(editor);
};
