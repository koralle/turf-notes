import type { RefObject } from "react";
import { useCallback, useRef, useState } from "react";

import type { LinkEditorState } from "../types";

export interface LinkEditorStateControl {
  readonly finishLinkEditor: () => void;
  readonly linkEditor: LinkEditorState | null;
  readonly openLinkEditor: (
    next: LinkEditorState,
    trigger: Element | null
  ) => void;
  readonly popoverTriggerRef: RefObject<Element | null>;
}

/** Popover の表示状態と起点要素を保持する。 */
export const useLinkEditorState = (
  linkEditorRef: RefObject<LinkEditorState | null>
): LinkEditorStateControl => {
  const [linkEditor, setLinkEditor] = useState<LinkEditorState | null>(null);
  const popoverTriggerRef = useRef<Element | null>(null);

  // Popover がアンマウントされる前に本文へフォーカスすると、後から来る RAC のフォーカス復帰で
  // body へ奪われる。閉じる state 更新は startTransition にせず同期で適用する。
  const finishLinkEditor = useCallback(() => {
    linkEditorRef.current = null;
    setLinkEditor(null);
  }, [linkEditorRef]);

  const openLinkEditor = useCallback(
    (next: LinkEditorState, trigger: Element | null) => {
      linkEditorRef.current = next;
      popoverTriggerRef.current = trigger;
      setLinkEditor(next);
    },
    [linkEditorRef]
  );

  return { finishLinkEditor, linkEditor, openLinkEditor, popoverTriggerRef };
};
