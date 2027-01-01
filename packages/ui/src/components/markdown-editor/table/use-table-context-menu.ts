import type { Editor } from "@tiptap/react";
import type {
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  RefObject,
} from "react";
import { startTransition, useCallback, useMemo, useRef, useState } from "react";
import type { ContextMenuEvent } from "react-aria/useContextMenu";
import { useContextMenu } from "react-aria/useContextMenu";

interface TableContextMenuState {
  x: number;
  y: number;
}

export interface TableContextMenuControl {
  closeMenu: (restoreFocus: boolean) => void;
  closeOnOpenChange: (isOpen: boolean) => void;
  contextMenuProps: HTMLAttributes<HTMLElement>;
  getTargetRect: () => DOMRect | null;
  menu: TableContextMenuState | null;
  handleContextMenuCapture: (event: ReactMouseEvent<HTMLDivElement>) => void;
  triggerRef: RefObject<Element | null>;
}

const TABLE_CELL_TYPES = new Set(["tableCell", "tableHeader"]);

const resolveSelectionPos = (editor: Editor, pos: number): number => {
  const $pos = editor.state.doc.resolve(pos);

  if ($pos.parent.inlineContent) {
    return pos;
  }

  if ($pos.nodeAfter?.isTextblock === true) {
    return pos + 1;
  }

  if (pos > 0 && $pos.nodeBefore?.isTextblock === true) {
    return pos - 1;
  }

  return pos;
};

const cellOfSelection = (editor: Editor): HTMLElement | null => {
  const { $from } = editor.state.selection;

  for (let { depth } = $from; depth > 0; depth -= 1) {
    const node = $from.node(depth);

    if (!TABLE_CELL_TYPES.has(node.type.name)) {
      continue;
    }

    const dom = editor.view.nodeDOM($from.before(depth));

    return dom instanceof HTMLElement ? dom : null;
  }

  return null;
};

export const useTableContextMenu = (
  editor: Editor | null
): TableContextMenuControl => {
  const [menu, setMenu] = useState<TableContextMenuState | null>(null);
  const triggerRef = useRef<Element | null>(null);
  const keyboardTriggerRef = useRef(false);

  const closeMenu = useCallback(
    (restoreFocus: boolean) => {
      setMenu(null);

      if (restoreFocus && editor && !editor.isDestroyed) {
        editor.commands.focus(undefined, { scrollIntoView: false });
      }
    },
    [editor]
  );

  const closeOnOpenChange = useCallback(
    (isOpen: boolean) => {
      if (!isOpen) {
        closeMenu(true);
      }
    },
    [closeMenu]
  );

  const getTargetRect = useCallback((): DOMRect | null => {
    if (menu === null) {
      return null;
    }

    return new DOMRect(menu.x, menu.y, 0, 0);
  }, [menu]);

  const onContextMenu = useCallback(
    (event: ContextMenuEvent) => {
      if (
        !editor ||
        editor.isDestroyed ||
        !editor.isEditable ||
        editor.view.composing
      ) {
        return;
      }

      const fromKeyboard = keyboardTriggerRef.current;

      keyboardTriggerRef.current = false;

      const { target, x, y } = event;
      const rect = target.getBoundingClientRect();
      const pointerX = rect.left + x;
      const pointerY = rect.top + y;
      let cell: HTMLElement | null = null;
      let clientX = pointerX;
      let clientY = pointerY;

      if (fromKeyboard) {
        cell =
          cellOfSelection(editor) ??
          editor.view.dom.querySelector<HTMLElement>(".selectedCell");

        if (cell === null) {
          return;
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
          return;
        }

        cell = closest;
      }

      const hasCellSelection =
        editor.view.dom.querySelector(".selectedCell") !== null;

      const insideSelection =
        hasCellSelection && cell.classList.contains("selectedCell");

      if (!fromKeyboard && !insideSelection) {
        const coords = editor.view.posAtCoords({
          left: clientX,
          top: clientY,
        });

        if (coords !== null) {
          editor.commands.setTextSelection(
            resolveSelectionPos(editor, coords.pos)
          );
        }
      }

      triggerRef.current = cell;

      // セル選択の DOM 更新は同期で行い、メニューのマウントは非緊急更新にする。
      startTransition(() => {
        setMenu({ x: clientX, y: clientY });
      });
    },
    [editor]
  );

  const raw = useContextMenu(editor === null ? {} : { onContextMenu });

  const rawOnKeyDown = raw.contextMenuProps.onKeyDown;

  // macOS の Ctrl+Enter は contextmenu イベントを出さない環境があるため、
  // フックのキーボード経路を「ポインタ位置」ではなく現在の選択セルとして扱う。
  const onContextMenuKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      if (event.ctrlKey && event.key === "Enter") {
        keyboardTriggerRef.current = true;
        window.setTimeout(() => {
          keyboardTriggerRef.current = false;
        }, 50);
      }

      rawOnKeyDown?.(event);
    },
    [rawOnKeyDown]
  );

  const contextMenuProps: HTMLAttributes<HTMLElement> = useMemo(
    () => ({
      ...raw.contextMenuProps,
      onKeyDown: onContextMenuKeyDown,
    }),
    [onContextMenuKeyDown, raw.contextMenuProps]
  );

  const handleContextMenuCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (
        !editor ||
        editor.isDestroyed ||
        !editor.isEditable ||
        editor.view.composing
      ) {
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      const cell = target?.closest("th, td");

      if (!(cell instanceof HTMLElement) || !editor.view.dom.contains(cell)) {
        // 表セル以外の右クリックは useContextMenu のハンドラを通さず、
        // ブラウザ標準のコンテキストメニューを残す。
        event.stopPropagation();
      }
    },
    [editor]
  );

  return useMemo(
    () => ({
      closeMenu,
      closeOnOpenChange,
      contextMenuProps,
      getTargetRect,
      menu,
      handleContextMenuCapture,
      triggerRef,
    }),
    [
      closeMenu,
      closeOnOpenChange,
      contextMenuProps,
      getTargetRect,
      handleContextMenuCapture,
      menu,
    ]
  );
};
