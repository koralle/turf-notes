import type { Editor } from "@tiptap/react";
import type {
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  RefObject,
} from "react";
import { useCallback, useMemo, useRef } from "react";
import type { ContextMenuEvent } from "react-aria/useContextMenu";
import { useContextMenu } from "react-aria/useContextMenu";

import { resolveContextMenuTarget } from "../context-menu-target";
import { resolveSelectionPos } from "../selection";
import type { TableContextMenuState } from "./use-context-menu-state";
import { useContextMenuState } from "./use-context-menu-state";

export interface TableContextMenuControl {
  readonly closeMenu: (restoreFocus: boolean) => void;
  readonly closeOnOpenChange: (isOpen: boolean) => void;
  readonly getTargetRect: () => DOMRect | null;
  readonly menu: TableContextMenuState | null;
  readonly triggerRef: RefObject<Element | null>;
}

export interface TableContextMenuBindings {
  readonly contextMenuProps: HTMLAttributes<HTMLElement>;
  readonly control: TableContextMenuControl;
  readonly handleContextMenuCapture: (
    event: ReactMouseEvent<HTMLDivElement>
  ) => void;
}

export const useTableContextMenu = (
  editor: Editor | null
): TableContextMenuBindings => {
  const {
    closeMenu,
    closeOnOpenChange,
    getTargetRect,
    menu,
    openMenu,
    triggerRef,
  } = useContextMenuState(editor);

  const keyboardTriggerRef = useRef(false);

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

      const target = resolveContextMenuTarget(editor, event, fromKeyboard);

      if (target === null) {
        return;
      }

      if (!fromKeyboard && !target.insideSelection) {
        const coords = editor.view.posAtCoords({
          left: target.clientX,
          top: target.clientY,
        });

        if (coords !== null) {
          editor.commands.setTextSelection(
            resolveSelectionPos(editor, coords.pos)
          );
        }
      }

      triggerRef.current = target.cell;
      openMenu(target.clientX, target.clientY);
    },
    [editor, openMenu, triggerRef]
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

  const control = useMemo(
    () => ({
      closeMenu,
      closeOnOpenChange,
      getTargetRect,
      menu,
      triggerRef,
    }),
    [closeMenu, closeOnOpenChange, getTargetRect, menu, triggerRef]
  );

  return { contextMenuProps, control, handleContextMenuCapture };
};
