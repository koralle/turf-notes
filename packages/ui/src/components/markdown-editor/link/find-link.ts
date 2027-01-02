import type { Editor } from "@tiptap/react";
import { getMarkRange } from "@tiptap/react";

import type { LinkInfo } from "./types";

export const findLinkAt = (editor: Editor, pos: number): LinkInfo | null => {
  const linkType = editor.schema.marks["link"];

  if (!linkType) {
    return null;
  }

  const { doc } = editor.state;

  for (const candidate of [pos, pos - 1]) {
    if (candidate < 0 || candidate > doc.content.size) {
      continue;
    }

    const $pos = doc.resolve(candidate);
    const range = getMarkRange($pos, linkType);

    if (!range) {
      continue;
    }

    const node = doc.resolve(range.from).nodeAfter;

    const mark =
      node?.marks.find((item) => item.type === linkType) ??
      $pos.marks().find((item) => item.type === linkType);

    if (!mark) {
      continue;
    }

    return { from: range.from, href: String(mark.attrs["href"]), to: range.to };
  }

  return null;
};
