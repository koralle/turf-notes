import type { Editor } from "@tiptap/react";
import { useCallback, useEffect, useRef } from "react";

interface SavedSelection {
  doc: unknown;
  from: number;
  to: number;
}

export interface MenuFocusRestore {
  onOpenChange: (isOpen: boolean) => void;
  runAction: (action: () => void) => void;
}

/**
 * メニュー項目のアクションを実行したときだけ、閉じたあとに本文へフォーカスを戻す。
 * Escape・トリガー再押下で閉じたときは RAC のフォーカス復帰に任せる。
 */
export const useMenuFocusRestore = (
  editor: Editor | null
): MenuFocusRestore => {
  const savedRef = useRef<SavedSelection | null>(null);
  const actedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      clearTimer();
    },
    [clearTimer]
  );

  const onOpenChange = useCallback(
    (isOpen: boolean) => {
      clearTimer();

      if (isOpen) {
        if (editor === null) {
          return;
        }

        const { selection } = editor.state;

        savedRef.current = {
          doc: editor.state.doc,
          from: selection.from,
          to: selection.to,
        };
        actedRef.current = false;

        return;
      }

      const saved = savedRef.current;
      const acted = actedRef.current;

      savedRef.current = null;
      actedRef.current = false;

      if (saved === null || !acted || editor === null) {
        return;
      }

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;

        if (editor.isDestroyed) {
          return;
        }

        if (editor.state.doc === saved.doc) {
          editor.commands.setTextSelection({
            from: saved.from,
            to: saved.to,
          });
        }

        editor.commands.focus(undefined, { scrollIntoView: false });
      }, 0);
    },
    [clearTimer, editor]
  );

  const runAction = useCallback((action: () => void) => {
    actedRef.current = true;
    action();
  }, []);

  return { onOpenChange, runAction };
};
