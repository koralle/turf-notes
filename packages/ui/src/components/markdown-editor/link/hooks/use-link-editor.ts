import type { Editor } from "@tiptap/react";
import type { RefObject } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { findLinkAt, restoreSelection } from "../link-range";
import type { LinkEditorState, LinkPillState } from "../link-range";
import { normalizeLinkUrl } from "../url";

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
}: LinkEditorControlsParams) => {
  const [linkEditor, setLinkEditor] = useState<LinkEditorState | null>(null);
  const popoverTriggerRef = useRef<Element | null>(null);

  // Popover がアンマウントされる前に本文へフォーカスすると、後から来る RAC のフォーカス復帰で
  // body へ奪われる。閉じる state 更新は startTransition にせず同期で適用する。
  const finishLinkEditor = useCallback(() => {
    linkEditorRef.current = null;
    setLinkEditor(null);
  }, [linkEditorRef]);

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

  const openLinkEditor = useCallback(
    (next: LinkEditorState, trigger: Element | null) => {
      hidePill();
      linkEditorRef.current = next;
      popoverTriggerRef.current = trigger;
      setLinkEditor(next);
    },
    [hidePill, linkEditorRef]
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

      const { doc, selection } = editor.state;
      const selectionRange = { from: selection.from, to: selection.to };
      let range = selectionRange;
      let existing = false;
      let href = "";
      const info = findLinkAt(editor, selection.from);

      if (
        info &&
        (selection.empty ||
          (info.from <= selection.from && info.to >= selection.to))
      ) {
        range = { from: info.from, to: info.to };
        existing = true;
        ({ href } = info);
      }

      openLinkEditor(
        {
          existing,
          href,
          range,
          savedDoc: doc,
          selection: selectionRange,
        },
        trigger ?? editor.view.dom
      );
    },
    [editor, openLinkEditor]
  );

  const openLinkEditorForBar = useCallback(
    (bar: LinkPillState) => {
      if (!editor || editor.isDestroyed) {
        return;
      }

      const { selection } = editor.state;

      openLinkEditor(
        {
          existing: true,
          href: bar.href,
          range: { from: bar.from, to: bar.to },
          savedDoc: editor.state.doc,
          selection: { from: selection.from, to: selection.to },
        },
        bar.anchor
      );
    },
    [editor, openLinkEditor]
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

  const applyLinkEditor = useCallback(
    (input: string) => {
      const { current } = linkEditorRef;

      if (!current || !editor || editor.isDestroyed) {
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

      if (current.range.from === current.range.to) {
        editor
          .chain()
          .setTextSelection(current.range)
          .insertContent({
            marks: [{ attrs: { href: url }, type: "link" }],
            text: url,
            type: "text",
          })
          .focus(undefined, { scrollIntoView: false })
          .run();
      } else {
        editor
          .chain()
          .setTextSelection(current.range)
          .setLink({ href: url })
          .setTextSelection(current.selection)
          .focus(undefined, { scrollIntoView: false })
          .run();
      }

      finishLinkEditor();
    },
    [editor, finishLinkEditor, linkEditorRef]
  );

  const removeLinkEditor = useCallback(() => {
    const { current } = linkEditorRef;

    if (!current || !editor || editor.isDestroyed) {
      return;
    }

    if (editor.state.doc !== current.savedDoc) {
      finishLinkEditor();

      return;
    }

    const linkType = editor.schema.marks["link"];

    if (!linkType) {
      return;
    }

    editor.commands.setTextSelection(current.range);
    editor.view.dispatch(
      editor.state.tr.removeMark(current.range.from, current.range.to, linkType)
    );
    editor.commands.setTextSelection(current.selection);
    editor.commands.focus(undefined, { scrollIntoView: false });
    finishLinkEditor();
  }, [editor, finishLinkEditor, linkEditorRef]);

  const openEditorLink = useCallback(
    (input: string) => {
      const url = normalizeLinkUrl(input);

      if (url !== null) {
        // 確認ダイアログを popover の下（zIndex 30 < 40）に隠さないよう先に閉じる。
        // ここだけは閉じる描画も緊急にして、ダイアログと popover が一瞬同居しないようにする。
        linkEditorRef.current = null;
        setLinkEditor(null);
        confirmOpen(url);
      }
    },
    [confirmOpen, linkEditorRef]
  );

  // Mod+K はリンク編集 Popover を開くショートカット。本文の外からもトリガーを渡せる。
  useEffect((): (() => void) | undefined => {
    if (!editor || editor.isDestroyed) {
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

      if (!editor.isEditable || editor.view.composing) {
        return;
      }

      event.preventDefault();
      // アプリ全体の検索（Mod+K）と重ならないよう、document のホットキーへ伝播させない。
      event.stopPropagation();
      openLinkEditorForSelection(dom);
    };

    dom.addEventListener("keydown", onKeyDown);

    return () => {
      dom.removeEventListener("keydown", onKeyDown);
    };
  }, [editor, openLinkEditorForSelection]);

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
