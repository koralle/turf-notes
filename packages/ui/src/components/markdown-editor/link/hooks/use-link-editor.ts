import type { Editor } from "@tiptap/react";
import type { RefObject } from "react";
import { useCallback } from "react";

import {
  linkEditorStateForBar,
  linkEditorStateForSelection,
} from "../link-editor-target";
import { restoreSelection } from "../restore-selection";
import type { LinkEditorState, LinkPillState } from "../types";
import { useLinkEditorActions } from "./use-link-editor-actions";
import { useLinkEditorShortcut } from "./use-link-editor-shortcut";
import { useLinkEditorState } from "./use-link-editor-state";

export interface LinkEditorControl {
  readonly applyLinkEditor: (input: string) => void;
  readonly cancelLinkEditor: () => void;
  readonly editPillLink: () => void;
  readonly handlePopoverOpenChange: (isOpen: boolean) => void;
  readonly linkEditor: LinkEditorState | null;
  readonly openEditorLink: (input: string) => void;
  readonly openLinkEditorForSelection: (trigger?: Element | null) => void;
  readonly popoverTriggerRef: RefObject<Element | null>;
  readonly removeLinkEditor: () => void;
}

interface LinkEditorControlsParams {
  confirmOpen: (href: string) => void;
  editor: Editor | null;
  hidePill: () => void;
  linkEditorRef: RefObject<LinkEditorState | null>;
  linkPillRef: RefObject<LinkPillState | null>;
}

/** リンク挿入・編集 Popover の状態遷移と、リンクマークの適用・解除を担う。 */
export const useLinkEditor = ({
  confirmOpen,
  editor,
  hidePill,
  linkEditorRef,
  linkPillRef,
}: LinkEditorControlsParams): LinkEditorControl => {
  const { finishLinkEditor, linkEditor, openLinkEditor, popoverTriggerRef } =
    useLinkEditorState(linkEditorRef);

  const { applyLinkEditor, openEditorLink, removeLinkEditor } =
    useLinkEditorActions({
      confirmOpen,
      editor,
      finishLinkEditor,
      linkEditorRef,
    });

  const open = useCallback(
    (next: LinkEditorState, trigger: Element | null) => {
      hidePill();
      openLinkEditor(next, trigger);
    },
    [hidePill, openLinkEditor]
  );

  const closeLinkEditor = useCallback(
    (restore: boolean) => {
      const { current } = linkEditorRef;

      if (current === null) {
        return;
      }

      finishLinkEditor();

      if (!restore || !editor || editor.isDestroyed) {
        return;
      }

      if (editor.state.doc !== current.savedDoc) {
        return;
      }

      restoreSelection(editor, current.selection);
    },
    [editor, finishLinkEditor, linkEditorRef]
  );

  const openLinkEditorForSelection = useCallback(
    (trigger?: Element | null) => {
      if (
        !editor ||
        editor.isDestroyed ||
        !editor.isEditable ||
        editor.view.composing
      ) {
        return;
      }

      open(linkEditorStateForSelection(editor), trigger ?? editor.view.dom);
    },
    [editor, open]
  );

  const openLinkEditorForBar = useCallback(
    (bar: LinkPillState) => {
      if (!editor || editor.isDestroyed) {
        return;
      }

      open(linkEditorStateForBar(editor, bar), bar.anchor);
    },
    [editor, open]
  );

  const editPillLink = useCallback(() => {
    const bar = linkPillRef.current;

    if (bar) {
      openLinkEditorForBar(bar);
    }
  }, [linkPillRef, openLinkEditorForBar]);

  const cancelLinkEditor = useCallback(() => {
    closeLinkEditor(true);
  }, [closeLinkEditor]);

  // Escape は Popover の onKeyDown でキャンセル済み。残りの閉じる操作は外側クリック等。
  const handlePopoverOpenChange = useCallback(
    (isOpen: boolean) => {
      if (!isOpen) {
        closeLinkEditor(false);
      }
    },
    [closeLinkEditor]
  );

  useLinkEditorShortcut(editor, openLinkEditorForSelection);

  return {
    applyLinkEditor,
    cancelLinkEditor,
    editPillLink,
    handlePopoverOpenChange,
    linkEditor,
    openEditorLink,
    openLinkEditorForSelection,
    popoverTriggerRef,
    removeLinkEditor,
  };
};
