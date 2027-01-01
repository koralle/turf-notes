import { getMarkRange } from "@tiptap/react";
import type { Editor } from "@tiptap/react";

export interface LinkPillState {
  anchor: HTMLAnchorElement;
  from: number;
  href: string;
  to: number;
}

export interface LinkEditorState {
  existing: boolean;
  href: string;
  /** マーク操作の対象範囲。 */
  range: { from: number; to: number };
  /** Popover を開いた時点の文書。外部 value 差し替えを検出する。 */
  savedDoc: unknown;
  /** Popover を開く前の元の selection。キャンセル・適用・解除後に戻す。 */
  selection: { from: number; to: number };
}

export interface LinkInfo {
  from: number;
  href: string;
  to: number;
}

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

export const restoreSelection = (
  editor: Editor,
  selection: { from: number; to: number }
): void => {
  editor.commands.setTextSelection({
    from: selection.from,
    to: selection.to,
  });
  editor.commands.focus(undefined, { scrollIntoView: false });
};
