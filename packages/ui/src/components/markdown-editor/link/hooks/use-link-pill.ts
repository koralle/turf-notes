import type { Editor } from "@tiptap/react";
import type { BubbleMenuProps } from "@tiptap/react/menus";
import type { RefObject } from "react";
import { useCallback, useEffect, useRef } from "react";

import { findLinkAt } from "../link-range";
import type { LinkEditorState, LinkInfo, LinkPillState } from "../link-range";

export const LINK_MENU_KEY = "markdownEditorLinkMenu";

export const LINK_BUBBLE_OPTIONS = {
  flip: {},
  offset: 8,
  placement: "top",
  strategy: "fixed",
} as const satisfies NonNullable<BubbleMenuProps["options"]>;

/** リンク小バーの表示・位置計算・外側操作でのクローズを担う。表示状態は ref と plugin 制御に一本化する。 */
export const useLinkPill = ({
  confirmOpen,
  editor,
  linkEditorRef,
}: {
  confirmOpen: (href: string) => void;
  editor: Editor | null;
  linkEditorRef: RefObject<LinkEditorState | null>;
}) => {
  const linkPillRef = useRef<LinkPillState | null>(null);
  const pillElementRef = useRef<HTMLDivElement | null>(null);

  const hidePill = useCallback(() => {
    if (linkPillRef.current === null) {
      return;
    }

    const { current: pillEl } = pillElementRef;

    // 小バー内のボタンにフォーカスがある状態で閉じると body にフォーカスが落ちるので本文へ戻す。
    if (
      pillEl !== null &&
      editor !== null &&
      !editor.isDestroyed &&
      document.activeElement !== null &&
      pillEl.contains(document.activeElement)
    ) {
      editor.commands.focus(undefined, { scrollIntoView: false });
    }

    linkPillRef.current = null;

    if (editor && !editor.isDestroyed) {
      editor.view.dispatch(editor.state.tr.setMeta(LINK_MENU_KEY, "hide"));
    }
  }, [editor]);

  // show meta は BubbleMenu プラグイン側で位置計算と表示の両方を行う。
  const showPill = useCallback(
    (info: LinkInfo, anchor: HTMLAnchorElement) => {
      linkPillRef.current = { ...info, anchor };

      if (editor && !editor.isDestroyed) {
        editor.view.dispatch(editor.state.tr.setMeta(LINK_MENU_KEY, "show"));
      }
    },
    [editor]
  );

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
      confirmOpen(bar.href);
    }
  }, [confirmOpen]);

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

  // 本文・document のイベントを購読して小バーを開閉する（表示状態は ref を読むので購読は editor の間だけ）。
  useEffect((): (() => void) | undefined => {
    if (!editor || editor.isDestroyed) {
      return undefined;
    }

    const { view } = editor;
    const { dom } = view;

    if (pillElementRef.current !== null) {
      // BubbleMenuPlugin が外側 div に tabIndex=0 を付けるため、Tab の1段目は中の Toolbar に入れる。
      pillElementRef.current.tabIndex = -1;
    }

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || !editor.isEditable) {
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      let anchor = target?.closest("a");

      if (!(anchor instanceof HTMLAnchorElement) || !dom.contains(anchor)) {
        anchor = null;

        for (const candidate of dom.querySelectorAll("a")) {
          const rect = candidate.getBoundingClientRect();

          if (
            event.clientX >= rect.left - 8 &&
            event.clientX <= rect.right + 8 &&
            event.clientY >= rect.top - 4 &&
            event.clientY <= rect.bottom + 4
          ) {
            anchor = candidate;
            break;
          }
        }
      }

      if (anchor === null) {
        return;
      }

      const rect = anchor.getBoundingClientRect();

      const coords = view.posAtCoords({
        left: Math.min(Math.max(event.clientX, rect.left + 1), rect.right - 1),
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
        confirmOpen(info.href);
        hidePill();

        return;
      }

      showPill(info, anchor);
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

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target instanceof Node ? event.target : null;

      if (
        linkPillRef.current === null ||
        (target !== null &&
          pillElementRef.current?.contains(target) === true) ||
        linkEditorRef.current !== null
      ) {
        return;
      }

      hidePill();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        linkPillRef.current === null ||
        linkEditorRef.current !== null
      ) {
        return;
      }

      hidePill();
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target instanceof Node ? event.target : null;

      if (
        target === null ||
        linkPillRef.current === null ||
        linkEditorRef.current !== null
      ) {
        return;
      }

      if (
        pillElementRef.current?.contains(target) === true ||
        view.dom.contains(target)
      ) {
        return;
      }

      hidePill();
    };

    dom.addEventListener("click", onClick);
    dom.addEventListener("compositionstart", hidePill);
    dom.addEventListener("focusout", onFocusOut);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);

    return () => {
      dom.removeEventListener("click", onClick);
      dom.removeEventListener("compositionstart", hidePill);
      dom.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [confirmOpen, editor, hidePill, linkEditorRef, showPill]);

  // キャレット移動でリンク内に入ったら小バーを出し、外へ出たら閉じる。
  useEffect((): (() => void) | undefined => {
    if (!editor || editor.isDestroyed) {
      return undefined;
    }

    const showPillForCaret = () => {
      if (!editor.isEditable || editor.view.composing) {
        return;
      }

      const { selection } = editor.state;

      if (!selection.empty) {
        return;
      }

      const info = findLinkAt(editor, selection.from);

      // リンク末尾の直後（to）は「小バーを閉じる」位置なので表示しない。
      if (
        info === null ||
        selection.from < info.from ||
        selection.from >= info.to
      ) {
        return;
      }

      let anchor: HTMLAnchorElement | null = null;

      try {
        const { node } = editor.view.domAtPos(info.from + 1);
        const element = node instanceof Element ? node : node.parentElement;

        if (element instanceof HTMLElement) {
          const found = element.closest("a");

          if (found instanceof HTMLAnchorElement) {
            anchor = found;
          }
        }
      } catch {
        return;
      }

      if (anchor === null) {
        return;
      }

      const { current } = linkPillRef;

      if (
        current !== null &&
        current.from === info.from &&
        current.to === info.to &&
        current.anchor === anchor
      ) {
        return;
      }

      showPill(info, anchor);
    };

    const handleTransaction = ({
      transaction,
    }: {
      transaction: { docChanged: boolean; selectionSet: boolean };
    }) => {
      const bar = linkPillRef.current;

      if (bar === null) {
        if (transaction.selectionSet) {
          showPillForCaret();
        }

        return;
      }

      if (transaction.docChanged) {
        hidePill();

        return;
      }

      const { selection } = editor.state;

      if (
        selection.empty &&
        selection.from >= bar.from &&
        selection.from < bar.to
      ) {
        return;
      }

      hidePill();
    };

    editor.on("transaction", handleTransaction);

    return () => {
      editor.off("transaction", handleTransaction);
    };
  }, [editor, hidePill, showPill]);

  return {
    getReferencedVirtualElement,
    hidePill,
    linkPillRef,
    openPillLink,
    pillElementRef,
    removePillLink,
    shouldShow,
  };
};
