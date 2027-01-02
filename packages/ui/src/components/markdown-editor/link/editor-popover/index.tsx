import type { RefObject } from "react";
import { memo, useCallback, useId, useState } from "react";
import { Dialog, Input, Label, Popover } from "react-aria-components";

import { Button } from "../../../button";
import { normalizeLinkUrl } from "../normalize-link-url";
import type { LinkEditorState } from "../types";
import {
  urlActions,
  urlActionsLeft,
  urlDialog,
  urlError,
  urlInput,
  urlInputInvalid,
  urlLabel,
  urlPopover,
} from "./styles";

const noRestoreFocus = () => null;

export interface LinkEditorPopoverProps {
  readonly linkEditor: LinkEditorState;
  readonly onApply: (url: string) => void;
  readonly onCancel: () => void;
  readonly onOpen: (url: string) => void;
  readonly onOpenChange: (isOpen: boolean) => void;
  readonly onRemove: () => void;
  readonly triggerRef: RefObject<Element | null>;
}

const LinkEditorPopoverBase = ({
  linkEditor,
  onApply,
  onCancel,
  onOpen,
  onOpenChange,
  onRemove,
  triggerRef,
}: LinkEditorPopoverProps) => {
  const inputId = useId();
  const errorId = useId();
  const [url, setUrl] = useState(linkEditor.href);
  const trimmed = url.trim();
  const normalized = normalizeLinkUrl(url);
  const invalid = trimmed !== "" && normalized === null;
  const canApply = trimmed !== "" && normalized !== null;

  // React 19 の ref クリーンアップで購読を外し、Popover の Escape 閉じる処理に頼らずキャンセルへ流す。
  const dialogRef = useCallback(
    (node: HTMLElement | null) => {
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onCancel();
        }
      };

      node?.addEventListener("keydown", onKeyDown);

      return () => {
        node?.removeEventListener("keydown", onKeyDown);
      };
    },
    [onCancel]
  );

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
        ref={dialogRef}
      >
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
      </Dialog>
    </Popover>
  );
};

export const LinkEditorPopover = memo(LinkEditorPopoverBase);

LinkEditorPopover.displayName = "LinkEditorPopover";
