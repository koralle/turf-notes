import type { BlockMenuId } from "../block-type";

export interface BlockCommandChain {
  readonly run: () => boolean;
  readonly setHeading: (options: { level: 1 | 2 | 3 }) => BlockCommandChain;
  readonly setParagraph: () => BlockCommandChain;
}

export interface BlockCommandEditor {
  readonly chain: () => BlockCommandChain;
}

const BLOCK_COMMANDS: Record<
  BlockMenuId,
  (editor: BlockCommandEditor) => void
> = {
  h1: (editor) => {
    editor.chain().setHeading({ level: 1 }).run();
  },
  h2: (editor) => {
    editor.chain().setHeading({ level: 2 }).run();
  },
  h3: (editor) => {
    editor.chain().setHeading({ level: 3 }).run();
  },
  paragraph: (editor) => {
    editor.chain().setParagraph().run();
  },
};

const BLOCK_COMMAND_BY_ID = new Map<
  string,
  (editor: BlockCommandEditor) => void
>(Object.entries(BLOCK_COMMANDS));

export const runBlockMenuAction = (
  editor: BlockCommandEditor,
  key: string
): void => {
  BLOCK_COMMAND_BY_ID.get(key)?.(editor);
};
