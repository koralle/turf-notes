import type { Editor } from "@tiptap/react";
import { useCallback, useState } from "react";

export interface CompositionHandlers {
  readonly isComposing: boolean;
  readonly onCompositionEnd: () => void;
  readonly onCompositionStart: () => void;
}

/** IME 変換中の状態と、確定後に保留した外部値を反映する処理を担う。 */
export const useComposition = ({
  applyPendingValue,
  editor,
}: {
  applyPendingValue: (editor: Editor) => void;
  editor: Editor | null;
}): CompositionHandlers => {
  const [isComposing, setIsComposing] = useState(false);

  const onCompositionStart = useCallback(() => {
    setIsComposing(true);
  }, []);

  const onCompositionEnd = useCallback(() => {
    setIsComposing(false);

    if (editor === null) {
      return;
    }

    queueMicrotask(() => {
      applyPendingValue(editor);
    });
  }, [applyPendingValue, editor]);

  return { isComposing, onCompositionEnd, onCompositionStart };
};
