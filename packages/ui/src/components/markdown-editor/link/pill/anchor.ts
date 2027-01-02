import type { Editor } from "@tiptap/react";

export type LinkAnchorEditor = Pick<Editor, "view">;

const anchorOfElement = (element: Element): HTMLAnchorElement | null => {
  const found = element.closest("a");

  return found instanceof HTMLAnchorElement ? found : null;
};

const anchorNearPoint = (
  candidates: readonly HTMLAnchorElement[],
  event: MouseEvent
): HTMLAnchorElement | null =>
  candidates.find((candidate) => {
    const rect = candidate.getBoundingClientRect();

    return (
      event.clientX >= rect.left - 8 &&
      event.clientX <= rect.right + 8 &&
      event.clientY >= rect.top - 4 &&
      event.clientY <= rect.bottom + 4
    );
  }) ?? null;

/** クリック位置にあるリンク要素を返す。テキスト端の余白クリックも拾う。 */
export const findAnchorAtEvent = (
  editor: LinkAnchorEditor,
  event: MouseEvent
): HTMLAnchorElement | null => {
  const { dom } = editor.view;
  const target = event.target instanceof Element ? event.target : null;
  const direct = target === null ? null : anchorOfElement(target);

  if (direct !== null && dom.contains(direct)) {
    return direct;
  }

  const candidates = [...dom.querySelectorAll<HTMLAnchorElement>("a")];

  return anchorNearPoint(candidates, event);
};

/** キャレット位置から対応するリンク要素を返す。 */
export const findAnchorAtCaret = (
  editor: LinkAnchorEditor,
  from: number
): HTMLAnchorElement | null => {
  try {
    const { node } = editor.view.domAtPos(from + 1);
    const element = node instanceof Element ? node : node.parentElement;

    return element instanceof HTMLElement ? anchorOfElement(element) : null;
  } catch {
    return null;
  }
};
