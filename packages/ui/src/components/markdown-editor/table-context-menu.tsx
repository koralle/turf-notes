import type { Editor } from "@tiptap/react";
import { Check } from "lucide-react";
import {
  Menu as AriaMenu,
  MenuItem,
  Popover,
  Separator,
} from "react-aria-components";
import { cx } from "styled-system/css";

import { commandDisabled, runTableContextAction } from "./commands";
import {
  menuCheckSlot,
  toolbarMenuList,
  toolbarMenuSeparator,
  toolbarMenuItem,
  toolbarMenuItemDanger,
  toolbarMenuPopover,
} from "./styles";
import type { ToolbarState } from "./toolbar-state";
import type { TableContextMenuControl } from "./use-table-context-menu";

const noRestoreFocus = () => null;

export const TableContextMenu = ({
  control,
  editor,
  locked,
  onRun,
  state,
}: {
  control: TableContextMenuControl;
  editor: Editor;
  locked: boolean;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => {
  const { closeMenu, closeOnOpenChange, getTargetRect, menu, triggerRef } =
    control;

  if (menu === null) {
    return null;
  }

  return (
    <Popover
      className={toolbarMenuPopover}
      getTargetRect={getTargetRect}
      isOpen
      offset={4}
      onOpenChange={closeOnOpenChange}
      placement="bottom start"
      restoreFocus={noRestoreFocus}
      triggerRef={triggerRef}
    >
      <AriaMenu
        aria-label="表の操作"
        autoFocus="first"
        className={toolbarMenuList}
        onAction={(key) => {
          onRun(() => {
            runTableContextAction(editor, String(key));
          });
          closeMenu(true);
        }}
      >
        <MenuItem
          className={toolbarMenuItem}
          id="add-row-before"
          isDisabled={commandDisabled(locked, state.canAddRowBefore)}
          textValue="行を上に追加"
        >
          <span className={menuCheckSlot} />
          行を上に追加
        </MenuItem>
        <MenuItem
          className={toolbarMenuItem}
          id="add-row-after"
          isDisabled={commandDisabled(locked, state.canAddRowAfter)}
          textValue="行を下に追加"
        >
          <span className={menuCheckSlot} />
          行を下に追加
        </MenuItem>
        <MenuItem
          className={toolbarMenuItem}
          id="delete-row"
          isDisabled={commandDisabled(locked, state.canDeleteRow)}
          textValue="行を削除"
        >
          <span className={menuCheckSlot} />
          行を削除
        </MenuItem>
        <Separator className={toolbarMenuSeparator} />
        <MenuItem
          className={toolbarMenuItem}
          id="add-column-before"
          isDisabled={commandDisabled(locked, state.canAddColumnBefore)}
          textValue="列を左に追加"
        >
          <span className={menuCheckSlot} />
          列を左に追加
        </MenuItem>
        <MenuItem
          className={toolbarMenuItem}
          id="add-column-after"
          isDisabled={commandDisabled(locked, state.canAddColumnAfter)}
          textValue="列を右に追加"
        >
          <span className={menuCheckSlot} />
          列を右に追加
        </MenuItem>
        <MenuItem
          className={toolbarMenuItem}
          id="delete-column"
          isDisabled={commandDisabled(locked, state.canDeleteColumn)}
          textValue="列を削除"
        >
          <span className={menuCheckSlot} />
          列を削除
        </MenuItem>
        <Separator className={toolbarMenuSeparator} />
        <MenuItem
          className={toolbarMenuItem}
          id="header"
          isDisabled={commandDisabled(locked, state.canToggleHeader)}
          textValue="ヘッダー行の切り替え"
        >
          <span className={menuCheckSlot}>
            {state.inTableHeader ? (
              <Check aria-hidden="true" size={16} />
            ) : null}
          </span>
          ヘッダー行の切り替え
        </MenuItem>
        <MenuItem
          className={cx(toolbarMenuItem, toolbarMenuItemDanger)}
          id="delete-table"
          isDisabled={commandDisabled(locked, state.canDeleteTable)}
          textValue="表を削除"
        >
          <span className={menuCheckSlot} />
          表を削除
        </MenuItem>
      </AriaMenu>
    </Popover>
  );
};
