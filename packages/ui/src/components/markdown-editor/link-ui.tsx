import type { Editor } from "@tiptap/react";
import type { BubbleMenuProps } from "@tiptap/react/menus";
import { BubbleMenu } from "@tiptap/react/menus";
import type { RefObject } from "react";
import { useEffect, useId, useState } from "react";
import { Input, Label, Popover, Toolbar } from "react-aria-components";

import { Button } from "../button";
import { normalizeLinkUrl } from "./commands";
import {
  linkPill,
  linkPillToolbar,
  urlActions,
  urlActionsLeft,
  urlDialog,
  urlError,
  urlInput,
  urlInputInvalid,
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
}) => {
  // BubbleMenuPlugin が外側 div に tabIndex=0 を付けるため、Tab の1段目は中の Toolbar に入れる。
  useEffect(() => {
    if (pillElementRef.current !== null) {
      pillElementRef.current.tabIndex = -1;
    }
  });

  return (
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
      <Toolbar aria-label="リンク操作" className={linkPillToolbar}>
        <Button
          onMouseDown={keepFocus}
          onPress={onOpen}
          size="sm"
          variant="ghost"
        >
          開く
        </Button>
        <Button
          onMouseDown={keepFocus}
          onPress={onEdit}
          size="sm"
          variant="ghost"
        >
          編集
        </Button>
        <Button
          onMouseDown={keepFocus}
          onPress={onRemove}
          size="sm"
          variant="ghost"
        >
          解除
        </Button>
      </Toolbar>
    </BubbleMenu>
  );
};

export const LinkEditorPopover = ({
  linkEditor,
  onApply,
  onCancel,
  onOpen,
  onOpenChange,
  onRemove,
  triggerRef,
}: {
  linkEditor: LinkEditorState;
  onApply: (url: string) => void;
  onCancel: () => void;
  onOpen: (url: string) => void;
  onOpenChange: (isOpen: boolean) => void;
  onRemove: () => void;
  triggerRef: RefObject<Element | null>;
}) => {
  const inputId = useId();
  const errorId = useId();
  const [url, setUrl] = useState(linkEditor.href);
  const trimmed = url.trim();
  const normalized = normalizeLinkUrl(url);
  const invalid = trimmed !== "" && normalized === null;
  const canApply = trimmed !== "" && normalized !== null;

  return (
    <Popover
      aria-label={linkEditor.existing ? "リンクを編集" : "リンクを挿入"}
      className={urlPopover}
      isOpen
      offset={8}
      onOpenChange={onOpenChange}
      placement="bottom start"
      restoreFocus={noRestoreFocus}
      triggerRef={triggerRef}
    >
      <div className={urlDialog}>
        <Label className={urlLabel} htmlFor={inputId}>
          URL
        </Label>
        <Input
          aria-describedby={invalid ? errorId : undefined}
          aria-invalid={invalid || undefined}
          autoFocus
          className={invalid ? `${urlInput} ${urlInputInvalid}` : urlInput}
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
        {invalid ? (
          <p className={urlError} id={errorId} role="alert">
            http(s) または mailto の URL を入力してください
          </p>
        ) : null}
        <div className={urlActions}>
          <div className={urlActionsLeft}>
            {linkEditor.existing ? (
              <>
                <Button
                  onPress={() => {
                    onOpen(url);
                  }}
                  size="sm"
                  variant="outline"
                >
                  開く
                </Button>
                <Button onPress={onRemove} size="sm" variant="danger">
                  解除
                </Button>
              </>
            ) : null}
          </div>
          <div className={urlActionsLeft}>
            <Button onPress={onCancel} size="sm" variant="ghost">
              キャンセル
            </Button>
            <Button
              isDisabled={!canApply}
              onPress={() => {
                onApply(url);
              }}
              size="sm"
              variant="primary"
            >
              適用
            </Button>
          </div>
        </div>
      </div>
    </Popover>
  );
};
