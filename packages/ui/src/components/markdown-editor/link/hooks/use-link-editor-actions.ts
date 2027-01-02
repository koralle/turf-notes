import type { Editor } from "@tiptap/react";
import type { RefObject } from "react";
import { useCallback } from "react";

import { isEditorAlive } from "../../editor-state";
import {
  applyLinkToSelection,
  removeLinkFromSelection,
} from "../link-editor-commands";
import { normalizeLinkUrl } from "../normalize-link-url";
import type { LinkEditorState } from "../types";

type LinkEditorActionEditor = Pick<
  Editor,
  "chain" | "commands" | "isDestroyed" | "schema" | "state" | "view"
>;

export interface LinkEditorActions {
  readonly applyLinkEditor: (input: string) => void;
  readonly openEditorLink: (input: string) => void;
  readonly removeLinkEditor: () => void;
}

/** リンク編集 Popover の適用・解除・別タブで開く操作を担う。 */
export const useLinkEditorActions = ({
  confirmOpen,
  editor,
  finishLinkEditor,
  linkEditorRef,
}: {
  confirmOpen: (href: string) => void;
  editor: LinkEditorActionEditor | null;
  finishLinkEditor: () => void;
  linkEditorRef: RefObject<LinkEditorState | null>;
}): LinkEditorActions => {
  const applyLinkEditor = useCallback(
    (input: string) => {
      const { current } = linkEditorRef;

      if (!current || !isEditorAlive(editor)) {
        return;
      }

      if (editor.state.doc !== current.savedDoc) {
        finishLinkEditor();

        return;
      }

      const url = normalizeLinkUrl(input);

      if (url === null) {
        return;
      }

      applyLinkToSelection(editor, current, url);
      finishLinkEditor();
    },
    [editor, finishLinkEditor, linkEditorRef]
  );

  const removeLinkEditor = useCallback(() => {
    const { current } = linkEditorRef;

    if (!current || !isEditorAlive(editor)) {
      return;
    }

    if (editor.state.doc !== current.savedDoc) {
      finishLinkEditor();

      return;
    }

    if (!removeLinkFromSelection(editor, current)) {
      return;
    }

    finishLinkEditor();
  }, [editor, finishLinkEditor, linkEditorRef]);

  const openEditorLink = useCallback(
    (input: string) => {
      const url = normalizeLinkUrl(input);

      if (url !== null) {
        // 確認ダイアログを popover の下（zIndex 30 < 40）に隠さないよう先に閉じる。
        // ここだけは閉じる描画も緊急にして、ダイアログと popover が一瞬同居しないようにする。
        finishLinkEditor();
        confirmOpen(url);
      }
    },
    [confirmOpen, finishLinkEditor]
  );

  return { applyLinkEditor, openEditorLink, removeLinkEditor };
};
