import type { Editor } from "@tiptap/react";
import type { BubbleMenuProps } from "@tiptap/react/menus";
import { BubbleMenu } from "@tiptap/react/menus";
import type { RefObject } from "react";
import { useId, useState } from "react";
import { Dialog, Input, Popover } from "react-aria-components";

import {
  linkPill,
  linkPillButton,
  urlActions,
  urlActionsLeft,
  urlButtonGhost,
  urlButtonOutline,
  urlButtonPrimary,
  urlDialog,
  urlInput,
  urlLabel,
  urlPopover,
} from "./styles";
import { LINK_BUBBLE_OPTIONS, LINK_MENU_KEY } from "./use-link-controls";
import type { LinkEditorState } from "./use-link-controls";

const keepFocus = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

const noRestoreFocus = () => null;

export const LinkPill = ({
  editor,
  getReferencedVirtualElement,
  onEdit,
  onOpen,
  onRemove,
  pillElementRef,
  shouldShow,
}: {
  editor: Editor;
  getReferencedVirtualElement: NonNullable<
    BubbleMenuProps["getReferencedVirtualElement"]
  >;
  onEdit: () => void;
  onOpen: () => void;
  onRemove: () => void;
  pillElementRef: RefObject<HTMLDivElement | null>;
  shouldShow: NonNullable<BubbleMenuProps["shouldShow"]>;
}) => (
  <BubbleMenu
    className={linkPill}
    editor={editor}
    getReferencedVirtualElement={getReferencedVirtualElement}
    options={LINK_BUBBLE_OPTIONS}
    pluginKey={LINK_MENU_KEY}
    ref={pillElementRef}
    shouldShow={shouldShow}
    updateDelay={0}
  >
    <button
      className={linkPillButton}
      onClick={onOpen}
      onMouseDown={keepFocus}
      type="button"
    >
      開く
    </button>
    <button
      className={linkPillButton}
      onClick={onEdit}
      onMouseDown={keepFocus}
      type="button"
    >
      編集
    </button>
    <button
      className={linkPillButton}
      onClick={onRemove}
      onMouseDown={keepFocus}
      type="button"
    >
      解除
    </button>
  </BubbleMenu>
);

export const LinkEditorPopover = ({
  linkEditor,
  onApply,
  onOpen,
  onOpenChange,
  onRemove,
  triggerRef,
}: {
  linkEditor: LinkEditorState;
  onApply: (url: string) => void;
  onOpen: (url: string) => void;
  onOpenChange: (isOpen: boolean) => void;
  onRemove: () => void;
  triggerRef: RefObject<Element | null>;
}) => {
  const inputId = useId();
  const [url, setUrl] = useState(linkEditor.href);
  const canApply = url.trim() !== "";

  return (
    <Popover
      className={urlPopover}
      isOpen
      offset={8}
      onOpenChange={onOpenChange}
      placement="bottom start"
      restoreFocus={noRestoreFocus}
      triggerRef={triggerRef}
    >
      <Dialog
        aria-label={linkEditor.existing ? "リンクを編集" : "リンクを挿入"}
        className={urlDialog}
      >
        <label className={urlLabel} htmlFor={inputId}>
          URL
        </label>
        <Input
          autoFocus
          className={urlInput}
          id={inputId}
          inputMode="url"
          onChange={(event) => {
            setUrl(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") {
              return;
            }

            if (!canApply) {
              return;
            }

            event.preventDefault();
            onApply(url);
          }}
          type="url"
          value={url}
        />
        <div className={urlActions}>
          <div className={urlActionsLeft}>
            {linkEditor.existing ? (
              <>
                <button
                  className={urlButtonOutline}
                  onClick={() => {
                    onOpen(url);
                  }}
                  type="button"
                >
                  開く
                </button>
                <button
                  className={urlButtonGhost}
                  onClick={onRemove}
                  type="button"
                >
                  解除
                </button>
              </>
            ) : null}
          </div>
          <button
            className={urlButtonPrimary}
            disabled={!canApply}
            onClick={() => {
              onApply(url);
            }}
            type="button"
          >
            適用
          </button>
        </div>
      </Dialog>
    </Popover>
  );
};
