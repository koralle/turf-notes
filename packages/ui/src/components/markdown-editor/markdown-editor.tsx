import { useCallback, useId, useState } from "react";

import { useFocusModality } from "../../lib/focus-modality";
import { ConfirmDeleteTableDialog } from "./confirm-delete-table";
import { ConfirmOpenLinkDialog } from "./confirm-open-link";
import { EditorContentArea } from "./content";
import { MarkdownEditorFallbackContent } from "./fallback/content";
import { useMarkdownEditor } from "./hooks/use-markdown-editor";
import { LinkEditorPopover } from "./link/editor-popover";
import { useLinkControls } from "./link/hooks/use-link-controls";
import { LinkPill } from "./link/pill";
import { EditorStatus } from "./status";
import { root } from "./styles";
import { useTableContextMenu } from "./table/hooks/use-table-context-menu";
import { EditorControls } from "./toolbar/editor-controls";

export interface MarkdownEditorProps {
  /** Markdown 文字列。 */
  value: string;
  /** ユーザーの編集で Markdown 文字列が変わったときだけ呼ぶ。 */
  onChange?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  disabled?: boolean | undefined;
  /** 項目のエラー。文言はアプリが決める。空でないとき欄が invalid になる。 */
  error?: string | undefined;
  /** 未保存の変更があるか。リンクを別タブで開く前に確認を挟む。 */
  isDirty?: boolean | undefined;
  id?: string | undefined;
  /** モバイル書式バーのポータル先。未指定ならエディタ内に描き、null なら受け皿の準備待ちで描かない。 */
  mobileToolbarContainer?: HTMLElement | null | undefined;
  "aria-label"?: string | undefined;
  "aria-describedby"?: string | undefined;
}

/** Markdown 文字列を受け取り、編集された Markdown 文字列を返す本文エディタ。 */
export const MarkdownEditor = (props: MarkdownEditorProps) => {
  useFocusModality();

  const errorId = useId();

  const describedBy =
    props.error === undefined
      ? props["aria-describedby"]
      : [props["aria-describedby"], errorId].filter(Boolean).join(" ");

  const { editor, isComposing, onCompositionEnd, onCompositionStart } =
    useMarkdownEditor({ ...props, "aria-describedby": describedBy });

  const tableMenu = useTableContextMenu(editor);
  const [pendingDeleteTable, setPendingDeleteTable] = useState(false);

  const handleRequestDeleteTable = useCallback(() => {
    setPendingDeleteTable(true);
  }, []);

  const linkControls = useLinkControls(editor, props.isDirty === true);

  const {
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
  } = linkControls;

  const {
    contextMenuProps: tableContextMenuProps,
    control: tableContextMenuControl,
    handleContextMenuCapture,
  } = tableMenu;

  const disabled = props.disabled === true;

  if (editor === null) {
    return (
      <div
        aria-busy
        className={root}
        data-readonly={disabled ? "" : undefined}
        data-invalid={props.error === undefined ? undefined : ""}
      >
        <MarkdownEditorFallbackContent
          mobileToolbarContainer={props.mobileToolbarContainer}
          placeholder={props.placeholder}
          value={props.value}
        />
      </div>
    );
  }

  return (
    <div
      className={root}
      data-readonly={disabled ? "" : undefined}
      data-invalid={props.error === undefined ? undefined : ""}
      onCompositionEnd={onCompositionEnd}
      onCompositionStart={onCompositionStart}
    >
      <EditorControls
        disabled={disabled}
        editor={editor}
        isComposing={isComposing}
        mobileToolbarContainer={props.mobileToolbarContainer}
        onOpenLink={openLinkEditorForSelection}
        onRequestDeleteTable={handleRequestDeleteTable}
        tableMenu={tableContextMenuControl}
      />
      <EditorStatus disabled={disabled} error={props.error} errorId={errorId} />
      <LinkPill
        editor={editor}
        getReferencedVirtualElement={getReferencedVirtualElement}
        onEdit={editPillLink}
        onOpen={openPillLink}
        onRemove={removePillLink}
        pillElementRef={pillElementRef}
        shouldShow={shouldShow}
      />
      {linkEditor === null ? null : (
        <LinkEditorPopover
          linkEditor={linkEditor}
          onApply={applyLinkEditor}
          onCancel={cancelLinkEditor}
          onOpen={openEditorLink}
          onOpenChange={handlePopoverOpenChange}
          onRemove={removeLinkEditor}
          triggerRef={popoverTriggerRef}
        />
      )}
      <EditorContentArea
        contextMenuProps={tableContextMenuProps}
        editor={editor}
        onContextMenuCapture={handleContextMenuCapture}
      />
      <ConfirmDeleteTableDialog
        editor={editor}
        isOpen={pendingDeleteTable}
        onOpenChange={setPendingDeleteTable}
      />
      <ConfirmOpenLinkDialog
        isOpen={pendingOpenUrl !== null}
        onCancel={cancelPendingOpen}
        onConfirm={confirmPendingOpen}
      />
    </div>
  );
};
