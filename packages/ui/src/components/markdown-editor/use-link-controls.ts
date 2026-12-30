import { getMarkRange } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import type { BubbleMenuProps } from "@tiptap/react/menus";
import { useCallback, useEffect, useRef, useState } from "react";

import { normalizeLinkUrl, openLinkUrl } from "./commands";

export const LINK_MENU_KEY = "markdownEditorLinkMenu";

export const LINK_BUBBLE_OPTIONS = {
  flip: {},
  offset: 8,
  placement: "top",
} as const satisfies NonNullable<BubbleMenuProps["options"]>;

export interface LinkPillState {
  anchor: HTMLAnchorElement;
  from: number;
  href: string;
  to: number;
}

export interface LinkEditorState {
  existing: boolean;
  href: string;
  /** マーク操作の対象範囲。 */
  range: { from: number; to: number };
  /** Popover を開いた時点の文書。外部 value 差し替えを検出する。 */
  savedDoc: unknown;
  /** Popover を開く前の元の selection。キャンセル・適用・解除後に戻す。 */
  selection: { from: number; to: number };
}

interface LinkInfo {
  from: number;
  href: string;
  to: number;
}

const findLinkAt = (editor: Editor, pos: number): LinkInfo | null => {
  const linkType = editor.schema.marks["link"];

  if (!linkType) {
    return null;
  }

  const { doc } = editor.state;

  for (const candidate of [pos, pos - 1]) {
    if (candidate < 0 || candidate > doc.content.size) {
      continue;
    }

    const $pos = doc.resolve(candidate);
    const range = getMarkRange($pos, linkType);

    if (!range) {
      continue;
    }

    const node = doc.resolve(range.from).nodeAfter;

    const mark =
      node?.marks.find((item) => item.type === linkType) ??
      $pos.marks().find((item) => item.type === linkType);

    if (!mark) {
      continue;
    }

    return { from: range.from, href: String(mark.attrs["href"]), to: range.to };
  }

  return null;
};

const restoreSelection = (
  editor: Editor,
  selection: { from: number; to: number }
): void => {
  editor.commands.setTextSelection({
    from: selection.from,
    to: selection.to,
  });
  editor.commands.focus(undefined, { scrollIntoView: false });
};

export const useLinkControls = (editor: Editor | null) => {
  const [linkPill, setLinkPill] = useState<LinkPillState | null>(null);
  const linkPillRef = useRef<LinkPillState | null>(null);
  const pillElementRef = useRef<HTMLDivElement | null>(null);
  const [linkEditor, setLinkEditor] = useState<LinkEditorState | null>(null);
  const linkEditorRef = useRef<LinkEditorState | null>(null);
  const popoverTriggerRef = useRef<Element | null>(null);

  const hidePill = useCallback(() => {
    if (linkPillRef.current === null) {
      return;
    }

    linkPillRef.current = null;
    setLinkPill(null);

    if (editor && !editor.isDestroyed) {
      editor.view.dispatch(editor.state.tr.setMeta(LINK_MENU_KEY, "hide"));
    }
  }, [editor]);

  const finishLinkEditor = useCallback(() => {
    linkEditorRef.current = null;
    setLinkEditor(null);
  }, []);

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
    [editor, finishLinkEditor]
  );

  const openLinkEditor = useCallback(
    (next: LinkEditorState, trigger: Element | null) => {
      hidePill();
      linkEditorRef.current = next;
      popoverTriggerRef.current = trigger;
      setLinkEditor(next);
    },
    [hidePill]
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
  }, [openLinkEditorForBar]);

  const cancelLinkEditor = useCallback(() => {
    closeLinkEditor(true);
  }, [closeLinkEditor]);

  const handlePopoverOpenChange = useCallback(
    (isOpen: boolean) => {
      if (!isOpen) {
        cancelLinkEditor();
      }
    },
    [cancelLinkEditor]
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
    [editor, finishLinkEditor]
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
  }, [editor, finishLinkEditor]);

  const removePillLink = useCallback(() => {
    const bar = linkPillRef.current;

    if (!bar || !editor || editor.isDestroyed) {
      return;
    }

    const linkType = editor.schema.marks["link"];

    if (!linkType) {
      return;
    }

    editor.view.dispatch(
      editor.state.tr.removeMark(bar.from, bar.to, linkType)
    );
    hidePill();
  }, [editor, hidePill]);

  const openPillLink = useCallback(() => {
    const bar = linkPillRef.current;

    if (bar) {
      openLinkUrl(bar.href);
    }
  }, []);

  const openEditorLink = useCallback((input: string) => {
    const url = normalizeLinkUrl(input);

    if (url !== null) {
      openLinkUrl(url);
    }
  }, []);

  const shouldShow = useCallback<NonNullable<BubbleMenuProps["shouldShow"]>>(
    ({ editor: currentEditor, state }) => {
      const bar = linkPillRef.current;

      if (!bar || !currentEditor.isEditable || currentEditor.view.composing) {
        return false;
      }

      return state.selection.empty;
    },
    []
  );

  const getReferencedVirtualElement = useCallback<
    NonNullable<BubbleMenuProps["getReferencedVirtualElement"]>
  >(() => {
    const anchor = linkPillRef.current?.anchor;

    if (!anchor || !anchor.isConnected) {
      return null;
    }

    const rect = anchor.getBoundingClientRect();

    return {
      getBoundingClientRect: () => rect,
      getClientRects: () => [rect],
    };
  }, []);

  // クリックしたときだけ小バーを出す。⌘/Ctrl+クリックはその場で開く。
  useEffect((): (() => void) | undefined => {
    if (!editor || editor.isDestroyed) {
      return undefined;
    }

    const { view } = editor;
    const { dom } = view;

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || !editor.isEditable) {
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest("a");

      if (!(anchor instanceof HTMLAnchorElement) || !dom.contains(anchor)) {
        return;
      }

      const coords = view.posAtCoords({
        left: event.clientX,
        top: event.clientY,
      });

      if (!coords) {
        return;
      }

      const info = findLinkAt(editor, coords.pos);

      if (!info) {
        return;
      }

      if (event.metaKey || event.ctrlKey) {
        event.preventDefault();
        openLinkUrl(info.href);
        hidePill();

        return;
      }

      linkPillRef.current = { ...info, anchor };
      setLinkPill(linkPillRef.current);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey ||
        event.key.toLowerCase() !== "k"
      ) {
        return;
      }

      if (!editor.isEditable || view.composing) {
        return;
      }

      event.preventDefault();
      openLinkEditorForSelection(dom);
    };

    const onCompositionStart = () => {
      hidePill();
    };

    const onFocusOut = (event: FocusEvent) => {
      if (linkPillRef.current === null) {
        return;
      }

      const next =
        event.relatedTarget instanceof Node ? event.relatedTarget : null;

      if (next !== null && pillElementRef.current?.contains(next) === true) {
        return;
      }

      hidePill();
    };

    dom.addEventListener("click", onClick);
    dom.addEventListener("keydown", onKeyDown);
    dom.addEventListener("compositionstart", onCompositionStart);
    dom.addEventListener("focusout", onFocusOut);

    return () => {
      dom.removeEventListener("click", onClick);
      dom.removeEventListener("keydown", onKeyDown);
      dom.removeEventListener("compositionstart", onCompositionStart);
      dom.removeEventListener("focusout", onFocusOut);
    };
  }, [editor, hidePill, openLinkEditorForSelection]);

  useEffect((): (() => void) | undefined => {
    if (!editor || editor.isDestroyed) {
      return undefined;
    }

    const handleTransaction = ({
      transaction,
    }: {
      transaction: { docChanged: boolean };
    }) => {
      const bar = linkPillRef.current;

      if (bar === null) {
        return;
      }

      if (transaction.docChanged) {
        hidePill();

        return;
      }

      const { selection } = editor.state;

      if (
        !selection.empty ||
        selection.from < bar.from ||
        selection.from >= bar.to
      ) {
        hidePill();
      }
    };

    editor.on("transaction", handleTransaction);

    return () => {
      editor.off("transaction", handleTransaction);
    };
  }, [editor, hidePill]);

  useEffect(() => {
    if (!editor || linkPill === null) {
      return;
    }

    const { view } = editor;

    if (!view.state.selection.empty || view.composing || !editor.isEditable) {
      hidePill();

      return;
    }

    view.dispatch(view.state.tr.setMeta(LINK_MENU_KEY, "show"));
    // show は「表示」だけで位置計算をしない（非表示中は updatePosition が早期 return する）。
    view.dispatch(view.state.tr.setMeta(LINK_MENU_KEY, "updatePosition"));
  }, [editor, hidePill, linkPill]);

  useEffect((): (() => void) | undefined => {
    if (linkPill === null) {
      return undefined;
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target instanceof Node ? event.target : null;

      if (
        target !== null &&
        pillElementRef.current?.contains(target) === true
      ) {
        return;
      }

      if (linkEditorRef.current !== null) {
        return;
      }

      hidePill();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || linkEditorRef.current !== null) {
        return;
      }

      hidePill();
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [hidePill, linkPill]);

  return {
    applyLinkEditor,
    editPillLink,
    getReferencedVirtualElement,
    handlePopoverOpenChange,
    linkEditor,
    openEditorLink,
    openLinkEditorForSelection,
    openPillLink,
    pillElementRef,
    popoverTriggerRef,
    removeLinkEditor,
    removePillLink,
    shouldShow,
  };
};
