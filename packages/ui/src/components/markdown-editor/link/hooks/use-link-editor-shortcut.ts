import type { Editor } from "@tiptap/react";
import { useEffect, useEffectEvent } from "react";

import { isEditorAlive, isEditorEditable } from "../../editor-state";

/** Mod+K はリンク編集 Popover を開くショートカット。本文の外からもトリガーを渡せる。 */
export const useLinkEditorShortcut = (
  editor: Editor | null,
  onOpen: (trigger?: Element | null) => void
): void => {
  const onOpenEvent = useEffectEvent(onOpen);

  useEffect((): (() => void) | undefined => {
    if (!isEditorAlive(editor)) {
      return undefined;
    }

    const { dom } = editor.view;

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey ||
        event.key.toLowerCase() !== "k"
      ) {
        return;
      }

      if (!isEditorEditable(editor)) {
        return;
      }

      event.preventDefault();
      // アプリ全体の検索（Mod+K）と重ならないよう、document のホットキーへ伝播させない。
      event.stopPropagation();
      onOpenEvent(dom);
    };

    dom.addEventListener("keydown", onKeyDown);

    return () => {
      dom.removeEventListener("keydown", onKeyDown);
    };
  }, [editor]);
};
