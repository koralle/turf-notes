import type { ContextMenuEvent } from "react-aria/useContextMenu";

import type { TableCellEditor } from "./selection";
import { cellOfSelection } from "./selection";

export type ContextMenuTarget = Readonly<{
  cell: HTMLElement;
  clientX: number;
  clientY: number;
  insideSelection: boolean;
}>;

/** 右クリック位置（キーボード経路では選択セル）からメニューの起点セルと座標を決める。 */
export const resolveContextMenuTarget = (
  editor: TableCellEditor,
  event: ContextMenuEvent,
  fromKeyboard: boolean
): ContextMenuTarget | null => {
  const { target, x, y } = event;
  const rect = target.getBoundingClientRect();
  const pointerX = rect.left + x;
  const pointerY = rect.top + y;
  let cell: HTMLElement | null;
  let clientX = pointerX;
  let clientY = pointerY;

  if (fromKeyboard) {
    cell =
      cellOfSelection(editor) ??
      editor.view.dom.querySelector<HTMLElement>(".selectedCell");

    if (cell === null) {
      return null;
    }

    const cellRect = cell.getBoundingClientRect();

    clientX = cellRect.left + cellRect.width / 2;
    clientY = cellRect.top + cellRect.height / 2;
  } else {
    const element = document.elementFromPoint(pointerX, pointerY);
    const closest = element?.closest("th, td") ?? null;

    if (
      !(closest instanceof HTMLElement) ||
      !editor.view.dom.contains(closest)
    ) {
      return null;
    }

    cell = closest;
  }

  const hasCellSelection =
    editor.view.dom.querySelector(".selectedCell") !== null;

  const insideSelection =
    hasCellSelection && cell.classList.contains("selectedCell");

  return { cell, clientX, clientY, insideSelection };
};
