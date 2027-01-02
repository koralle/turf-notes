import type { Editor } from "@tiptap/react";

export const BLOCK_MENU_IDS = ["paragraph", "h1", "h2", "h3"] as const;

export type BlockMenuId = (typeof BLOCK_MENU_IDS)[number];

export type BlockType = BlockMenuId | "heading";

export type HeadingLevel = number | undefined;

type TextblockLike = Readonly<{
  attrs: Readonly<{ level?: HeadingLevel }>;
  isTextblock: boolean;
  type: Readonly<{ name: string }>;
}>;

export type BlockTypeSelection = Readonly<{
  $from: Readonly<{
    nodeAfter: TextblockLike | null;
    nodeBefore: TextblockLike | null;
    parent: TextblockLike;
  }>;
  $to: Readonly<{
    parent: TextblockLike;
  }>;
}>;

const BLOCK_LABELS = {
  h1: "見出し1",
  h2: "見出し2",
  h3: "見出し3",
  heading: "見出し",
  paragraph: "本文",
} as const satisfies Record<BlockType, string>;

export type BlockLabel = (typeof BLOCK_LABELS)[BlockType];

const HEADING_LEVEL_IDS = new Map<HeadingLevel, BlockMenuId>([
  [1, "h1"],
  [2, "h2"],
  [3, "h3"],
]);

export const blockLabel = (blockType: BlockType): BlockLabel =>
  BLOCK_LABELS[blockType];

export const blockMenuId = (blockType: BlockType): BlockMenuId | null =>
  blockType === "heading" ? null : blockType;

export const blockTypeFrom = (
  nodeTypeName: string,
  level: HeadingLevel
): BlockType =>
  nodeTypeName === "heading"
    ? (HEADING_LEVEL_IDS.get(level) ?? "heading")
    : "paragraph";

const blockNodeOfSelection = (selection: BlockTypeSelection) => {
  const { $from } = selection;

  if ($from.parent.isTextblock) {
    return $from.parent;
  }

  const candidate = $from.nodeAfter ?? $from.nodeBefore;

  if (candidate?.isTextblock === true) {
    return candidate;
  }

  const { $to } = selection;

  return $to.parent.isTextblock ? $to.parent : null;
};

export const blockTypeOfSelection = (
  selection: BlockTypeSelection
): BlockType => {
  const node = blockNodeOfSelection(selection);

  if (node === null) {
    return "paragraph";
  }

  return blockTypeFrom(node.type.name, node.attrs.level);
};

type BlockTypeEditor = Pick<Editor, "state">;

/** 全体選択でも本文の先頭ブロックになり、編集中の見出し段を正しく返す。 */
export const blockTypeOf = (editor: BlockTypeEditor): BlockType =>
  blockTypeOfSelection(editor.state.selection);
