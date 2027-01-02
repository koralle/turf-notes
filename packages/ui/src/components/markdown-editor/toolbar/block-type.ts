import type { Editor } from "@tiptap/react";

export const BLOCK_MENU_IDS = ["paragraph", "h1", "h2", "h3"] as const;

export type BlockMenuId = (typeof BLOCK_MENU_IDS)[number];

export type BlockType = BlockMenuId | "heading";

const BLOCK_LABELS: Record<BlockType, string> = {
  h1: "見出し1",
  h2: "見出し2",
  h3: "見出し3",
  heading: "見出し",
  paragraph: "本文",
};

export const blockLabel = (blockType: BlockType): string =>
  BLOCK_LABELS[blockType];

export const blockMenuId = (blockType: BlockType): BlockMenuId | null =>
  blockType === "heading" ? null : blockType;

const blockNodeOf = (editor: Editor) => {
  const { selection } = editor.state;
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

/** 全体選択でも本文の先頭ブロックになり、編集中の見出し段を正しく返す。 */
export const blockTypeOf = (editor: Editor): BlockType => {
  const node = blockNodeOf(editor);

  if (node?.type.name !== "heading") {
    return "paragraph";
  }

  const { level } = node.attrs;

  if (level === 1) {
    return "h1";
  }

  if (level === 2) {
    return "h2";
  }

  if (level === 3) {
    return "h3";
  }

  return "heading";
};
