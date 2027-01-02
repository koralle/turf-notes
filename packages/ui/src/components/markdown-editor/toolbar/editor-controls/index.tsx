import type { Editor } from "@tiptap/react";
import { memo, useCallback } from "react";

import type { TableContextMenuControl } from "../../table/hooks/use-table-context-menu";
import { EditorControlsView } from "../controls-view";
import { useToolbarState } from "../hooks/use-toolbar-state";
import { ImeBadge } from "../ime-badge";
import { isToolbarLocked, runEditorCommand } from "../toolbar-guards";

export interface EditorControlsProps {
  readonly disabled: boolean;
  readonly editor: Editor;
  readonly isComposing: boolean;
  readonly mobileToolbarContainer?: HTMLElement | null | undefined;
  readonly onOpenLink: (trigger: Element | null) => void;
  readonly onRequestDeleteTable: () => void;
  readonly tableMenu: TableContextMenuControl;
}

const EditorControlsBase = ({
  disabled,
  editor,
  isComposing,
  mobileToolbarContainer,
  onOpenLink,
  onRequestDeleteTable,
  tableMenu,
}: EditorControlsProps) => {
  const state = useToolbarState(editor);
  const locked = isToolbarLocked(editor, disabled, isComposing);
  const imeBadgeNode = isComposing && !disabled ? <ImeBadge /> : null;

  const onRun = useCallback(
    (command: () => void) => {
      runEditorCommand(editor, disabled, isComposing, command);
    },
    [disabled, editor, isComposing]
  );

  return (
    <EditorControlsView
      editor={editor}
      imeBadge={imeBadgeNode}
      locked={locked}
      mobileToolbarContainer={mobileToolbarContainer}
      onOpenLink={onOpenLink}
      onRequestDeleteTable={onRequestDeleteTable}
      onRun={onRun}
      state={state}
      tableMenu={tableMenu}
    />
  );
};

export const EditorControls = memo(EditorControlsBase);

EditorControls.displayName = "EditorControls";
