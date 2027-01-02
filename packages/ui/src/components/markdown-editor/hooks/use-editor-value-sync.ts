import type { Editor } from "@tiptap/react";
import { startTransition, useCallback, useRef, useState } from "react";

import type { MarkdownEditorProps } from "../markdown-editor";
import type { ValueSyncAction } from "./editor-value-state";
import {
  consumePendingValue,
  initialValueSyncState,
  reconcileExternalValue,
  recordEmittedValue,
} from "./editor-value-state";

type MarkdownValueEditor = Pick<
  Editor,
  "commands" | "getMarkdown" | "isDestroyed" | "view"
>;

export interface EditorValueSync {
  readonly applyPendingValue: (editor: MarkdownValueEditor) => void;
  readonly onUpdate: (payload: { editor: MarkdownValueEditor }) => void;
  readonly syncValue: (editor: MarkdownValueEditor, nextValue: string) => void;
}

const setMarkdownContent = (
  editor: MarkdownValueEditor,
  value: string
): void => {
  editor.commands.setContent(value, {
    contentType: "markdown",
    emitUpdate: false,
  });
};

const runSyncAction = (
  editor: MarkdownValueEditor,
  action: ValueSyncAction
): void => {
  if (action.type === "set-content") {
    setMarkdownContent(editor, action.value);
  }
};

/**
 * 外部 value とエディタの同期、および編集結果の親への通知を担う。
 * 状態遷移は editor-value-state の純粋関数に任せ、ここは IO の実行だけを行う。
 */
export const useEditorValueSync = ({
  onChange,
  value,
}: Pick<MarkdownEditorProps, "onChange" | "value">): EditorValueSync => {
  // 初期値だけを持つ state で setter は使わない。
  // oxlint-disable-next-line react/hook-use-state -- 初回だけ状態を作るための遅延初期化
  const [initialState] = useState(() => initialValueSyncState(value));
  const stateRef = useRef(initialState);

  const onUpdate = useCallback(
    ({ editor: current }: { editor: MarkdownValueEditor }) => {
      if (onChange === undefined) {
        return;
      }

      const next = current.getMarkdown();

      stateRef.current = recordEmittedValue(stateRef.current, next);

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
      const transition = reconcileExternalValue(stateRef.current, nextValue, {
        composing: editor.view.composing,
        readMarkdown: () => editor.getMarkdown(),
      });

      stateRef.current = transition.state;
      runSyncAction(editor, transition.action);
    },
    []
  );

  const applyPendingValue = useCallback((editor: MarkdownValueEditor) => {
    const transition = consumePendingValue(stateRef.current, {
      composing: editor.view.composing,
      isDestroyed: editor.isDestroyed,
      readMarkdown: () => editor.getMarkdown(),
    });

    stateRef.current = transition.state;
    runSyncAction(editor, transition.action);
  }, []);

  return { applyPendingValue, onUpdate, syncValue };
};
