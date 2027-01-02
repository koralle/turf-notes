import type { Editor } from "@tiptap/react";
import type { RefObject } from "react";
import { startTransition, useCallback, useRef, useState } from "react";
import type { ReadonlyDeep } from "type-fest";

export type TableContextMenuState = ReadonlyDeep<{
  x: number;
  y: number;
}>;

export interface ContextMenuStateControl {
  readonly closeMenu: (restoreFocus: boolean) => void;
  readonly closeOnOpenChange: (isOpen: boolean) => void;
  readonly getTargetRect: () => DOMRect | null;
  readonly menu: TableContextMenuState | null;
  readonly openMenu: (x: number, y: number) => void;
  readonly triggerRef: RefObject<Element | null>;
}

/** 表の右クリックメニューの表示状態と、フォーカス復帰を含む開閉を担う。 */
export const useContextMenuState = (
  editor: Editor | null
): ContextMenuStateControl => {
  const [menu, setMenu] = useState<TableContextMenuState | null>(null);
  const triggerRef = useRef<Element | null>(null);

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

  const openMenu = useCallback((x: number, y: number) => {
    // セル選択の DOM 更新は同期で行い、メニューのマウントは非緊急更新にする。
    startTransition(() => {
      setMenu({ x, y });
    });
  }, []);

  return {
    closeMenu,
    closeOnOpenChange,
    getTargetRect,
    menu,
    openMenu,
    triggerRef,
  };
};
