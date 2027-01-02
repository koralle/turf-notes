import type { Editor } from "@tiptap/react";

export type LinkAnchorEditor = Pick<Editor, "view">;

/** クリック位置にあるリンク要素を返す。テキスト端の余白クリックも拾う。 */
export const findAnchorAtEvent = (
  editor: LinkAnchorEditor,
  event: MouseEvent
): HTMLAnchorElement | null => {
  const { dom } = editor.view;
  const target = event.target instanceof Element ? event.target : null;
  const direct = target?.closest("a");

  if (direct instanceof HTMLAnchorElement && dom.contains(direct)) {
    return direct;
  }

  for (const candidate of dom.querySelectorAll("a")) {
    const rect = candidate.getBoundingClientRect();

    if (
      event.clientX >= rect.left - 8 &&
      event.clientX <= rect.right + 8 &&
      event.clientY >= rect.top - 4 &&
      event.clientY <= rect.bottom + 4
    ) {
      return candidate;
    }
  }

  return null;
};

/** キャレット位置から対応するリンク要素を返す。 */
export const findAnchorAtCaret = (
  editor: LinkAnchorEditor,
  from: number
): HTMLAnchorElement | null => {
  try {
    const { node } = editor.view.domAtPos(from + 1);
    const element = node instanceof Element ? node : node.parentElement;

    if (element instanceof HTMLElement) {
      const found = element.closest("a");

      if (found instanceof HTMLAnchorElement) {
        return found;
      }
    }
  } catch {
    return null;
  }

  return null;
};
