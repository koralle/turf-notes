import type { ContextMenuEvent } from "react-aria/useContextMenu";

import type { TableCellEditor } from "./selection";
import { cellOfSelection } from "./selection";

type ContextMenuPoint = Readonly<{
  x: number;
  y: number;
}>;

export type ContextMenuTarget = Readonly<{
  cell: HTMLElement;
  clientX: number;
  clientY: number;
  insideSelection: boolean;
}>;

const centerOf = (rect: DOMRect): ContextMenuPoint => ({
  x: rect.left + rect.width / 2,
  y: rect.top + rect.height / 2,
});

const pointOfEvent = (event: ContextMenuEvent): ContextMenuPoint => {
  const rect = event.target.getBoundingClientRect();

  return { x: rect.left + event.x, y: rect.top + event.y };
};

const targetFromKeyboard = (
  editor: TableCellEditor
): Readonly<{ cell: HTMLElement; point: ContextMenuPoint }> | null => {
  const cell =
    cellOfSelection(editor) ??
    editor.view.dom.querySelector<HTMLElement>(".selectedCell");

  return cell === null
    ? null
    : { cell, point: centerOf(cell.getBoundingClientRect()) };
};

const targetFromPointer = (
  editor: TableCellEditor,
  point: ContextMenuPoint
): Readonly<{ cell: HTMLElement; point: ContextMenuPoint }> | null => {
  const element = document.elementFromPoint(point.x, point.y);
  const closest = element?.closest("th, td") ?? null;

  if (!(closest instanceof HTMLElement) || !editor.view.dom.contains(closest)) {
    return null;
  }

  return { cell: closest, point };
};

/** 右クリック位置（キーボード経路では選択セル）からメニューの起点セルと座標を決める。 */
export const resolveContextMenuTarget = (
  editor: TableCellEditor,
  event: ContextMenuEvent,
  fromKeyboard: boolean
): ContextMenuTarget | null => {
  const target = fromKeyboard
    ? targetFromKeyboard(editor)
    : targetFromPointer(editor, pointOfEvent(event));

  if (target === null) {
    return null;
  }

  const hasCellSelection =
    editor.view.dom.querySelector(".selectedCell") !== null;

  const insideSelection =
    hasCellSelection && target.cell.classList.contains("selectedCell");

  return {
    cell: target.cell,
    clientX: target.point.x,
    clientY: target.point.y,
    insideSelection,
  };
};
