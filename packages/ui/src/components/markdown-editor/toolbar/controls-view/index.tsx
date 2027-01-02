import { TableContextMenu } from "../../table/context-menu";
import type { TableContextMenuControl } from "../../table/hooks/use-table-context-menu";
import { MobileToolbar } from "../mobile-toolbar";
import { PcToolbar } from "../pc-toolbar";
import type { ToolbarCommonProps } from "../types";
import { mountMobileToolbar } from "./mount-mobile-toolbar";

export interface EditorControlsViewProps extends ToolbarCommonProps {
  readonly mobileToolbarContainer?: HTMLElement | null | undefined;
  readonly tableMenu?: TableContextMenuControl | undefined;
}

export const EditorControlsView = ({
  editor,
  imeBadge,
  locked,
  mobileToolbarContainer,
  onOpenLink,
  onRequestDeleteTable,
  onRun,
  state,
  tableMenu,
}: EditorControlsViewProps) => {
  const toolbarProps = {
    editor,
    imeBadge,
    locked,
    onOpenLink,
    onRequestDeleteTable,
    onRun,
    state,
  };

  return (
    <>
      {mountMobileToolbar(
        <MobileToolbar {...toolbarProps} />,
        mobileToolbarContainer
      )}
      <PcToolbar {...toolbarProps} />
      {editor === null || tableMenu === undefined ? null : (
        <TableContextMenu
          control={tableMenu}
          editor={editor}
          locked={locked}
          onRequestDeleteTable={onRequestDeleteTable}
          onRun={onRun}
          state={state}
        />
      )}
    </>
  );
};
