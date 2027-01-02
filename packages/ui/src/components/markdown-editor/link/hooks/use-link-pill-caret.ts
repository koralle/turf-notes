import type { Editor } from "@tiptap/react";
import type { RefObject } from "react";
import { useEffect, useEffectEvent } from "react";

import { isEditorAlive, isEditorEditable } from "../../editor-state";
import { findLinkAt } from "../find-link";
import { findAnchorAtCaret } from "../pill/anchor";
import type { LinkInfo, LinkPillState } from "../types";

/** キャレット移動でリンク内に入ったら小バーを出し、外へ出たら閉じる。 */
export const useLinkPillCaret = ({
  editor,
  hidePill,
  linkPillRef,
  showPill,
}: {
  editor: Editor | null;
  hidePill: () => void;
  linkPillRef: RefObject<LinkPillState | null>;
  showPill: (info: LinkInfo, anchor: HTMLAnchorElement) => void;
}): void => {
  const hidePillEvent = useEffectEvent(hidePill);
  const showPillEvent = useEffectEvent(showPill);

  useEffect((): (() => void) | undefined => {
    if (!isEditorAlive(editor)) {
      return undefined;
    }

    const showPillForCaret = () => {
      if (!isEditorEditable(editor)) {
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

      const anchor = findAnchorAtCaret(editor, info.from);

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

      showPillEvent(info, anchor);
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
        hidePillEvent();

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

      hidePillEvent();
    };

    editor.on("transaction", handleTransaction);

    return () => {
      editor.off("transaction", handleTransaction);
    };
  }, [editor, linkPillRef]);
};
