import type { Editor } from "@tiptap/react";

export type BlockType = "h1" | "h2" | "h3" | "heading" | "paragraph";

export const blockLabel = (blockType: BlockType): string => {
  if (blockType === "paragraph") {
    return "本文";
  }

  if (blockType === "heading") {
    return "見出し";
  }

  return `見出し${blockType.slice(1)}`;
};

export const blockMenuId = (
  blockType: BlockType
): "paragraph" | "h1" | "h2" | "h3" | null =>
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
