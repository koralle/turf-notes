import type { Editor } from "@tiptap/react";
import { startTransition, useCallback, useRef } from "react";

import type { MarkdownEditorProps } from "../markdown-editor";

type MarkdownValueEditor = Pick<
  Editor,
  "commands" | "getMarkdown" | "isDestroyed" | "view"
>;

export interface EditorValueSync {
  readonly applyPendingValue: (editor: MarkdownValueEditor) => void;
  readonly onUpdate: (payload: { editor: MarkdownValueEditor }) => void;
  readonly syncValue: (editor: MarkdownValueEditor, nextValue: string) => void;
}

/**
 * 外部 value とエディタの同期、および編集結果の親への通知を担う。
 * 自分の編集の反響を emittedValuesRef で見分け、外部からの差し替えと区別する。
 */
export const useEditorValueSync = ({
  onChange,
  value,
}: Pick<MarkdownEditorProps, "onChange" | "value">): EditorValueSync => {
  const lastValueRef = useRef(value);
  // startTransition で遅れて戻ってくる古い onChange の値も「自分の編集の反響」として無視する。
  const emittedValuesRef = useRef<Set<string>>(new Set());
  const pendingValueRef = useRef<string | null>(null);

  const onUpdate = useCallback(
    ({ editor: current }: { editor: MarkdownValueEditor }) => {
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
    [onChange]
  );

  const syncValue = useCallback(
    (editor: MarkdownValueEditor, nextValue: string) => {
      if (lastValueRef.current === nextValue) {
        return;
      }

      lastValueRef.current = nextValue;

      if (emittedValuesRef.current.delete(nextValue)) {
        pendingValueRef.current = null;

        return;
      }

      emittedValuesRef.current.clear();
      pendingValueRef.current = null;

      if (editor.view.composing) {
        pendingValueRef.current = nextValue;

        return;
      }

      if (editor.getMarkdown() === nextValue) {
        return;
      }

      editor.commands.setContent(nextValue, {
        contentType: "markdown",
        emitUpdate: false,
      });
    },
    []
  );

  const applyPendingValue = useCallback((editor: MarkdownValueEditor) => {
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
  }, []);

  return { applyPendingValue, onUpdate, syncValue };
};
