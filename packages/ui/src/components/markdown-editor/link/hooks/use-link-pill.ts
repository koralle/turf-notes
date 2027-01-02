import type { Editor } from "@tiptap/react";
import type { BubbleMenuProps } from "@tiptap/react/menus";
import type { RefObject } from "react";
import { useCallback, useRef } from "react";

import { isEditorAlive } from "../../editor-state";
import { LINK_MENU_KEY } from "../pill/bubble-options";
import type { LinkEditorState, LinkInfo, LinkPillState } from "../types";
import { useLinkPillCaret } from "./use-link-pill-caret";
import { useLinkPillEvents } from "./use-link-pill-events";

export interface LinkPillControl {
  readonly getReferencedVirtualElement: NonNullable<
    BubbleMenuProps["getReferencedVirtualElement"]
  >;
  readonly hidePill: () => void;
  readonly linkPillRef: RefObject<LinkPillState | null>;
  readonly openPillLink: () => void;
  readonly pillElementRef: RefObject<HTMLDivElement | null>;
  readonly removePillLink: () => void;
  readonly shouldShow: NonNullable<BubbleMenuProps["shouldShow"]>;
}

/** リンク小バーの表示・位置計算・外側操作でのクローズを担う。表示状態は ref と plugin 制御に一本化する。 */
export const useLinkPill = ({
  confirmOpen,
  editor,
  linkEditorRef,
}: {
  confirmOpen: (href: string) => void;
  editor: Editor | null;
  linkEditorRef: RefObject<LinkEditorState | null>;
}): LinkPillControl => {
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
      isEditorAlive(editor) &&
      document.activeElement !== null &&
      pillEl.contains(document.activeElement)
    ) {
      editor.commands.focus(undefined, { scrollIntoView: false });
    }

    linkPillRef.current = null;

    if (isEditorAlive(editor)) {
      editor.view.dispatch(editor.state.tr.setMeta(LINK_MENU_KEY, "hide"));
    }
  }, [editor]);

  // show meta は BubbleMenu プラグイン側で位置計算と表示の両方を行う。
  const showPill = useCallback(
    (info: LinkInfo, anchor: HTMLAnchorElement) => {
      linkPillRef.current = { ...info, anchor };

      if (isEditorAlive(editor)) {
        editor.view.dispatch(editor.state.tr.setMeta(LINK_MENU_KEY, "show"));
      }
    },
    [editor]
  );

  const removePillLink = useCallback(() => {
    const bar = linkPillRef.current;

    if (!bar || !isEditorAlive(editor)) {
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

  useLinkPillEvents({
    confirmOpen,
    editor,
    hidePill,
    linkEditorRef,
    linkPillRef,
    pillElementRef,
    showPill,
  });

  useLinkPillCaret({ editor, hidePill, linkPillRef, showPill });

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
