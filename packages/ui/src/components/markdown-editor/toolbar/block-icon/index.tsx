import { Heading1, Heading2, Heading3, Pilcrow } from "lucide-react";

import type { BlockType } from "../block-type";

export const BlockIcon = ({ blockType }: { blockType: BlockType }) => {
  if (blockType === "paragraph") {
    return <Pilcrow aria-hidden="true" size={18} />;
  }

  if (blockType === "h1") {
    return <Heading1 aria-hidden="true" size={18} />;
  }

  if (blockType === "h3") {
    return <Heading3 aria-hidden="true" size={18} />;
  }

  return <Heading2 aria-hidden="true" size={18} />;
};
