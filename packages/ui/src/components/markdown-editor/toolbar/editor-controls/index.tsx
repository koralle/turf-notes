import type { Editor } from "@tiptap/react";
import { Lock } from "lucide-react";
import { memo, useCallback } from "react";

import { hiddenLabel } from "../../../../styles";
import type { TableContextMenuControl } from "../../table/hooks/use-table-context-menu";
import { EditorControlsView } from "../controls-view";
import { useToolbarState } from "../hooks/use-toolbar-state";
import { isToolbarLocked, runEditorCommand } from "../toolbar-commands";
import { imeBadge } from "./styles";

const ImeBadge = () => (
  <span className={imeBadge}>
    <Lock aria-hidden="true" size={12} />
    <span aria-hidden="true">変換中</span>
    <span className={hiddenLabel}>変換中は書式を変更できません</span>
  </span>
);

const EditorControlsBase = ({
  disabled,
  editor,
  isComposing,
  mobileToolbarContainer,
  onOpenLink,
  onRequestDeleteTable,
  tableMenu,
}: {
  disabled: boolean;
  editor: Editor;
  isComposing: boolean;
  mobileToolbarContainer?: HTMLElement | null | undefined;
  onOpenLink: (trigger: Element | null) => void;
  onRequestDeleteTable: () => void;
  tableMenu: TableContextMenuControl;
}) => {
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
