import type { Editor } from "@tiptap/react";
import { useRef } from "react";
import type { Simplify } from "type-fest";

import type { LinkEditorState } from "../types";
import type { LinkEditorControl } from "./use-link-editor";
import { useLinkEditor } from "./use-link-editor";
import type { LinkPillControl } from "./use-link-pill";
import { useLinkPill } from "./use-link-pill";
import type { OpenLinkControl } from "./use-open-link";
import { useOpenLink } from "./use-open-link";

export type LinkControls = Simplify<
  Pick<
    LinkEditorControl,
    | "applyLinkEditor"
    | "cancelLinkEditor"
    | "editPillLink"
    | "handlePopoverOpenChange"
    | "linkEditor"
    | "openEditorLink"
    | "openLinkEditorForSelection"
    | "popoverTriggerRef"
    | "removeLinkEditor"
  > &
    Pick<
      LinkPillControl,
      | "getReferencedVirtualElement"
      | "openPillLink"
      | "pillElementRef"
      | "removePillLink"
      | "shouldShow"
    > &
    Pick<
      OpenLinkControl,
      "cancelPendingOpen" | "confirmPendingOpen" | "pendingOpenUrl"
    >
>;

/** リンクの小バー・編集 Popover・別タブで開く確認を組み合わせて MarkdownEditor へ渡す。 */
export const useLinkControls = (
  editor: Editor | null,
  isDirty = false
): LinkControls => {
  const linkEditorRef = useRef<LinkEditorState | null>(null);

  const { cancelPendingOpen, confirmOpen, confirmPendingOpen, pendingOpenUrl } =
    useOpenLink(isDirty);

  const {
    getReferencedVirtualElement,
    hidePill,
    linkPillRef,
    openPillLink,
    pillElementRef,
    removePillLink,
    shouldShow,
  } = useLinkPill({ confirmOpen, editor, linkEditorRef });

  const {
    applyLinkEditor,
    cancelLinkEditor,
    editPillLink,
    handlePopoverOpenChange,
    linkEditor,
    openEditorLink,
    openLinkEditorForSelection,
    popoverTriggerRef,
    removeLinkEditor,
  } = useLinkEditor({
    confirmOpen,
    editor,
    hidePill,
    linkEditorRef,
    linkPillRef,
  });

  return {
    applyLinkEditor,
    cancelLinkEditor,
    cancelPendingOpen,
    confirmPendingOpen,
    editPillLink,
    getReferencedVirtualElement,
    handlePopoverOpenChange,
    linkEditor,
    openEditorLink,
    openLinkEditorForSelection,
    openPillLink,
    pendingOpenUrl,
    pillElementRef,
    popoverTriggerRef,
    removeLinkEditor,
    removePillLink,
    shouldShow,
  };
};
