import { EditorContent } from "@tiptap/react";
import { useCallback, useId, useState } from "react";

import { useFocusModality } from "../../lib/focus-modality";
import { ConfirmDialog } from "../confirm-dialog";
import { InlineError } from "../inline-error";
import { MarkdownEditorFallbackContent } from "./fallback";
import { LinkEditorPopover } from "./link/link-editor-popover";
import { LinkPill } from "./link/link-pill";
import { useLinkControls } from "./link/use-link-controls";
import { contentArea, contentShell, root } from "./styles/editor";
import { editorError, readonlyNote } from "./styles/status";
import { useTableContextMenu } from "./table/use-table-context-menu";
import { EditorControls } from "./toolbar/editor-controls";
import { useMarkdownEditor } from "./use-markdown-editor";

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

  const { contextMenuProps: tableContextMenuProps, handleContextMenuCapture } =
    tableMenu;

  const disabled = props.disabled === true;

  return (
    <div
      aria-busy={editor === null ? true : undefined}
      className={root}
      data-readonly={disabled ? "" : undefined}
      data-invalid={props.error === undefined ? undefined : ""}
      onCompositionEnd={onCompositionEnd}
      onCompositionStart={onCompositionStart}
    >
      {editor === null ? (
        <MarkdownEditorFallbackContent
          mobileToolbarContainer={props.mobileToolbarContainer}
          placeholder={props.placeholder}
        />
      ) : (
        <>
          <EditorControls
            disabled={disabled}
            editor={editor}
            isComposing={isComposing}
            mobileToolbarContainer={props.mobileToolbarContainer}
            onOpenLink={openLinkEditorForSelection}
            onRequestDeleteTable={handleRequestDeleteTable}
            tableMenu={tableMenu}
          />
          {disabled ? <p className={readonlyNote}>読み取り専用</p> : null}
          {props.error === undefined ? null : (
            <InlineError className={editorError} id={errorId}>
              {props.error}
            </InlineError>
          )}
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
        </>
      )}
      <div
        className={contentShell}
        {...tableContextMenuProps}
        onContextMenuCapture={handleContextMenuCapture}
      >
        <EditorContent className={contentArea} editor={editor} />
      </div>
      <ConfirmDialog
        action={() => {
          editor?.chain().deleteTable().run();
          setPendingDeleteTable(false);
        }}
        confirmLabel="表を削除"
        description="表を削除します。元に戻すボタンで取り消せます。"
        isOpen={pendingDeleteTable}
        onOpenChange={setPendingDeleteTable}
        title="表を削除"
        variant="danger"
      />
      <ConfirmDialog
        action={confirmPendingOpen}
        confirmLabel="別タブで開く"
        description="未保存の変更があります。下書きは自動保存されないため、タブを閉じると失われます。"
        isOpen={pendingOpenUrl !== null}
        onOpenChange={cancelPendingOpen}
        title="別タブで開きますか？"
        variant="primary"
      />
    </div>
  );
};
