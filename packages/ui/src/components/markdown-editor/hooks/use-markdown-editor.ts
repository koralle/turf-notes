import type { Editor } from "@tiptap/react";
import { useEditor } from "@tiptap/react";
import { useEffect, useMemo, useState } from "react";

import { editorAttributesOf } from "../editor-attributes";
import { markdownEditorExtensions } from "../extensions";
import type { MarkdownEditorProps } from "../markdown-editor";
import type { CompositionHandlers } from "./use-composition";
import { useComposition } from "./use-composition";
import { useEditorValueSync } from "./use-editor-value-sync";

export interface MarkdownEditorController extends CompositionHandlers {
  readonly editor: Editor | null;
}

/**
 * エディタの生成と、属性・編集可能状態・外部 value の同期を組み立てる。
 */
export const useMarkdownEditor = ({
  "aria-describedby": ariaDescribedBy,
  "aria-label": ariaLabel,
  disabled = false,
  error,
  id,
  onChange,
  placeholder,
  value,
}: MarkdownEditorProps): MarkdownEditorController => {
  // 初期値はマウント時に固定する。外部値は setContent で同期するので、ここは変化させない。
  // oxlint-disable-next-line react/hook-use-state -- 初期値だけを持つ state で setter は使わない
  const [initialContent] = useState(value);

  const editorProps = useMemo(
    () => ({
      attributes: editorAttributesOf({
        ariaDescribedBy,
        ariaLabel: ariaLabel ?? "本文",
        disabled,
        error,
        id,
        placeholder,
      }),
    }),
    [ariaDescribedBy, ariaLabel, disabled, error, id, placeholder]
  );

  const { applyPendingValue, onUpdate, syncValue } = useEditorValueSync({
    onChange,
    value,
  });

  const editor = useEditor({
    content: initialContent,
    contentType: "markdown",
    editable: !disabled,
    editorProps,
    extensions: markdownEditorExtensions,
    immediatelyRender: false,
    onUpdate,
    shouldRerenderOnTransaction: false,
  });

  // 初期値は content として渡してあるので、マウント直後の正規化差では再 setContent しない。
  // 親から戻ってきた値が実質同じ場合も含め、外部から値が変わったときだけ反映する。
  useEffect(() => {
    if (editor === null) {
      return;
    }

    syncValue(editor, value);
  }, [editor, syncValue, value]);

  useEffect(() => {
    if (editor === null) {
      return;
    }

    // setEditable は既定で update を発火するため、prop 由来の変更では onChange を呼ばない。
    editor.setOptions({
      editable: !disabled,
      editorProps,
    });
  }, [disabled, editor, editorProps]);

  const { isComposing, onCompositionEnd, onCompositionStart } = useComposition({
    applyPendingValue,
    editor,
  });

  return { editor, isComposing, onCompositionEnd, onCompositionStart };
};
