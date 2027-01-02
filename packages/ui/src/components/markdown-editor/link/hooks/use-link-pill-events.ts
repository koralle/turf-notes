import type { Editor } from "@tiptap/react";
import type { RefObject } from "react";
import { useEffect, useEffectEvent } from "react";

import { isEditorAlive } from "../../editor-state";
import { findLinkAt } from "../find-link";
import { findAnchorAtEvent } from "../pill/anchor";
import type { LinkEditorState, LinkInfo, LinkPillState } from "../types";

/** 本文・document のイベントを購読して小バーを開閉する。 */
export const useLinkPillEvents = ({
  confirmOpen,
  editor,
  hidePill,
  linkEditorRef,
  linkPillRef,
  pillElementRef,
  showPill,
}: {
  confirmOpen: (href: string) => void;
  editor: Editor | null;
  hidePill: () => void;
  linkEditorRef: RefObject<LinkEditorState | null>;
  linkPillRef: RefObject<LinkPillState | null>;
  pillElementRef: RefObject<HTMLDivElement | null>;
  showPill: (info: LinkInfo, anchor: HTMLAnchorElement) => void;
}): void => {
  const confirmOpenEvent = useEffectEvent(confirmOpen);
  const hidePillEvent = useEffectEvent(hidePill);
  const showPillEvent = useEffectEvent(showPill);

  useEffect((): (() => void) | undefined => {
    if (!isEditorAlive(editor)) {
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

      const anchor = findAnchorAtEvent(editor, event);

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
        confirmOpenEvent(info.href);
        hidePillEvent();

        return;
      }

      showPillEvent(info, anchor);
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

      hidePillEvent();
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

      hidePillEvent();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        linkPillRef.current === null ||
        linkEditorRef.current !== null
      ) {
        return;
      }

      hidePillEvent();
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

      hidePillEvent();
    };

    dom.addEventListener("click", onClick);
    dom.addEventListener("compositionstart", hidePillEvent);
    dom.addEventListener("focusout", onFocusOut);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);

    return () => {
      dom.removeEventListener("click", onClick);
      dom.removeEventListener("compositionstart", hidePillEvent);
      dom.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [editor, linkEditorRef, linkPillRef, pillElementRef]);
};
