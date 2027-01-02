import type { ReactNode } from "react";
import { createPortal } from "react-dom";

import { TableContextMenu } from "../../table/context-menu";
import type { TableContextMenuControl } from "../../table/hooks/use-table-context-menu";
import { MobileToolbar } from "../mobile-toolbar";
import { PcToolbar } from "../pc-toolbar";
import type { ToolbarCommonProps } from "../types";

const mountMobileToolbar = (
  mobile: ReactNode,
  container: HTMLElement | null | undefined
): ReactNode => {
  if (container === undefined) {
    return mobile;
  }

  if (container === null) {
    return null;
  }

  return createPortal(mobile, container);
};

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
}: ToolbarCommonProps & {
  mobileToolbarContainer?: HTMLElement | null | undefined;
  tableMenu?: TableContextMenuControl | undefined;
}) => {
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
