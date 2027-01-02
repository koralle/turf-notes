import type { Editor } from "@tiptap/react";
import { getMarkRange } from "@tiptap/react";

import type { LinkInfo } from "./types";

export type LinkLookupEditor = Pick<Editor, "schema" | "state">;

type LinkMarkType = NonNullable<LinkLookupEditor["schema"]["marks"][string]>;

type ProseMirrorDoc = LinkLookupEditor["state"]["doc"];

const candidatePositions = (docSize: number, pos: number): readonly number[] =>
  [pos, pos - 1].filter((candidate) => candidate >= 0 && candidate <= docSize);

const linkInfoAt = (
  doc: ProseMirrorDoc,
  linkType: LinkMarkType,
  candidate: number
): LinkInfo | null => {
  const $pos = doc.resolve(candidate);
  const range = getMarkRange($pos, linkType);

  if (!range) {
    return null;
  }

  const node = doc.resolve(range.from).nodeAfter;

  const mark =
    node?.marks.find((item) => item.type === linkType) ??
    $pos.marks().find((item) => item.type === linkType);

  if (!mark) {
    return null;
  }

  return { from: range.from, href: String(mark.attrs["href"]), to: range.to };
};

export const findLinkAt = (
  editor: LinkLookupEditor,
  pos: number
): LinkInfo | null => {
  const linkType = editor.schema.marks["link"];

  if (!linkType) {
    return null;
  }

  const { doc } = editor.state;

  return (
    candidatePositions(doc.content.size, pos)
      .map((candidate) => linkInfoAt(doc, linkType, candidate))
      .find((info): info is LinkInfo => info !== null) ?? null
  );
};
