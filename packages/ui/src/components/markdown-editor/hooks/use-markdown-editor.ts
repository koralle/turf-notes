import { useEditor } from "@tiptap/react";
import { startTransition, useEffect, useMemo, useRef, useState } from "react";

import { markdownEditorExtensions } from "../extensions";
import type { MarkdownEditorProps } from "../markdown-editor";

const attributesOf = ({
  ariaDescribedBy,
  ariaLabel,
  disabled,
  error,
  id,
  placeholder,
}: {
  ariaDescribedBy: string | undefined;
  ariaLabel: string;
  disabled: boolean;
  error: string | undefined;
  id: string | undefined;
  placeholder: string | undefined;
}) => {
  const attributes: Record<string, string> = {};

  attributes["aria-label"] = ariaLabel;

  if (ariaDescribedBy !== undefined) {
    attributes["aria-describedby"] = ariaDescribedBy;
  }

  if (disabled) {
    attributes["aria-disabled"] = "true";
  }

  if (error !== undefined) {
    attributes["aria-invalid"] = "true";
  }

  if (id !== undefined) {
    attributes["id"] = id;
  }

  if (placeholder !== undefined && placeholder !== "") {
    attributes["aria-placeholder"] = placeholder;
    attributes["data-placeholder"] = placeholder;
  }

  return attributes;
};

/**
 * エディタの生成と制御。初期値・外部 value の同期、IME 変換中のガード、
 * ユーザー編集のときだけ onChange を呼ぶことをここで担う。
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
}: MarkdownEditorProps) => {
  const lastValueRef = useRef(value);
  // startTransition で遅れて戻ってくる古い onChange の値も「自分の編集の反響」として無視する。
  const emittedValuesRef = useRef<Set<string>>(new Set());
  const pendingValueRef = useRef<string | null>(null);
  // 初期値はマウント時に固定する。外部値は setContent で同期するので、ここは変化させない。
  // oxlint-disable-next-line react/hook-use-state -- 初期値だけを持つ state で setter は使わない
  const [initialContent] = useState(value);
  const [isComposing, setIsComposing] = useState(false);

  const editorProps = useMemo(
    () => ({
      attributes: attributesOf({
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

  const editor = useEditor({
    content: initialContent,
    contentType: "markdown",
    editable: !disabled,
    editorProps,
    extensions: markdownEditorExtensions,
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => {
      if (onChange === undefined) {
        return;
      }

      const next = current.getMarkdown();
      const emitted = emittedValuesRef.current;

      emitted.add(next);

      // 親が値を返さない場合でも、反響の記録が増え続けないように直近だけ残す。
      if (emitted.size > 100) {
        const oldest = emitted.values().next().value;

        if (oldest !== undefined) {
          emitted.delete(oldest);
        }
      }

      // Tiptap のトランザクション中に親の state を直接更新すると flushSync 警告が出るため、
      // マイクロタスクへ逃がしてから React の transition として通知する。
      queueMicrotask(() => {
        startTransition(() => {
          onChange(next);
        });
      });
    },
    shouldRerenderOnTransaction: false,
  });

  // 初期値は content として渡してあるので、マウント直後の正規化差では再 setContent しない。
  // 親から戻ってきた値が実質同じ場合も含め、外部から値が変わったときだけ反映する。
  useEffect(() => {
    if (editor === null || lastValueRef.current === value) {
      return;
    }

    lastValueRef.current = value;

    if (emittedValuesRef.current.delete(value)) {
      pendingValueRef.current = null;

      return;
    }

    emittedValuesRef.current.clear();
    pendingValueRef.current = null;

    if (editor.view.composing) {
      pendingValueRef.current = value;

      return;
    }

    if (editor.getMarkdown() === value) {
      return;
    }

    editor.commands.setContent(value, {
      contentType: "markdown",
      emitUpdate: false,
    });
  }, [editor, value]);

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

  const onCompositionStart = () => {
    setIsComposing(true);
  };

  // IME の変換中は外部値で置換せず、確定後に保留した値だけを反映する。
  const onCompositionEnd = () => {
    setIsComposing(false);

    if (editor === null) {
      return;
    }

    queueMicrotask(() => {
      if (editor.isDestroyed || editor.view.composing) {
        return;
      }

      const pending = pendingValueRef.current;

      pendingValueRef.current = null;

      if (pending === null || editor.getMarkdown() === pending) {
        return;
      }

      editor.commands.setContent(pending, {
        contentType: "markdown",
        emitUpdate: false,
      });
    });
  };

  return { editor, isComposing, onCompositionEnd, onCompositionStart };
};
