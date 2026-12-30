import { EditorContent } from "@tiptap/react";

import { LinkEditorPopover, LinkPill } from "./link-ui";
import { root } from "./styles";
import { EditorControls } from "./toolbar";
import { useLinkControls } from "./use-link-controls";
import { useMarkdownEditor } from "./use-markdown-editor";
import { useTableContextMenu } from "./use-table-context-menu";

export interface MarkdownEditorProps {
  /** Markdown 文字列。 */
  value: string;
  /** ユーザーの編集で Markdown 文字列が変わったときだけ呼ぶ。 */
  onChange?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  disabled?: boolean | undefined;
  id?: string | undefined;
  "aria-label"?: string | undefined;
}

/** Markdown 文字列を受け取り、編集された Markdown 文字列を返す本文エディタ。 */
export const MarkdownEditor = (props: MarkdownEditorProps) => {
  const { editor, isComposing, onCompositionEnd, onCompositionStart } =
    useMarkdownEditor(props);

  const tableMenu = useTableContextMenu(editor);

  const { contextMenuProps: tableContextMenuProps, handleContextMenuCapture } =
    tableMenu;

  const {
    applyLinkEditor,
    editPillLink,
    getReferencedVirtualElement,
    handlePopoverOpenChange,
    linkEditor,
    openEditorLink,
    openLinkEditorForSelection,
    openPillLink,
    pillElementRef,
    popoverTriggerRef,
    removeLinkEditor,
    removePillLink,
    shouldShow,
  } = useLinkControls(editor);

  const disabled = props.disabled === true;

  return (
    <div
      className={root}
      onCompositionEnd={onCompositionEnd}
      onCompositionStart={onCompositionStart}
    >
      {editor === null ? null : (
        <>
          <EditorControls
            disabled={disabled}
            editor={editor}
            isComposing={isComposing}
            onOpenLink={openLinkEditorForSelection}
            tableMenu={tableMenu}
          />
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
              onOpen={openEditorLink}
              onOpenChange={handlePopoverOpenChange}
              onRemove={removeLinkEditor}
              triggerRef={popoverTriggerRef}
            />
          )}
        </>
      )}
      <div
        {...tableContextMenuProps}
        onContextMenuCapture={handleContextMenuCapture}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
};
