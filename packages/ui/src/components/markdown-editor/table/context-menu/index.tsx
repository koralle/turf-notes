import type { Editor } from "@tiptap/react";
import { Check } from "lucide-react";
import { memo } from "react";
import {
  Menu as AriaMenu,
  MenuItem,
  Popover,
  Separator,
} from "react-aria-components";
import { cx } from "styled-system/css";

import { hiddenLabel } from "../../../../styles";
import {
  menuCheckSlot,
  menuItem,
  menuItemDanger,
  menuList,
  menuPopover,
  menuSeparator,
} from "../../menu/styles";
import { commandDisabled } from "../../toolbar/toolbar-guards";
import type { ToolbarState } from "../../toolbar/toolbar-state";
import type { TableContextMenuControl } from "../hooks/use-table-context-menu";
import { runTableContextAction } from "../table-commands";

const noRestoreFocus = () => null;

export interface TableContextMenuProps {
  readonly control: TableContextMenuControl;
  readonly editor: Editor;
  readonly locked: boolean;
  readonly onRequestDeleteTable: () => void;
  readonly onRun: (command: () => void) => void;
  readonly state: ToolbarState;
}

const TableContextMenuBase = ({
  control,
  editor,
  locked,
  onRequestDeleteTable,
  onRun,
  state,
}: TableContextMenuProps) => {
  const { closeMenu, closeOnOpenChange, getTargetRect, menu, triggerRef } =
    control;

  if (menu === null) {
    return null;
  }

  return (
    <Popover
      className={menuPopover}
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
        className={menuList}
        onAction={(key) => {
          if (key === "delete-table") {
            closeMenu(true);
            onRequestDeleteTable();

            return;
          }

          onRun(() => {
            runTableContextAction(editor, String(key));
          });
          closeMenu(true);
        }}
      >
        <MenuItem
          className={menuItem}
          id="add-row-before"
          isDisabled={commandDisabled(locked, state.canAddRowBefore)}
          textValue="行を上に追加"
        >
          <span className={menuCheckSlot} />
          行を上に追加
        </MenuItem>
        <MenuItem
          className={menuItem}
          id="add-row-after"
          isDisabled={commandDisabled(locked, state.canAddRowAfter)}
          textValue="行を下に追加"
        >
          <span className={menuCheckSlot} />
          行を下に追加
        </MenuItem>
        <MenuItem
          className={menuItem}
          id="delete-row"
          isDisabled={commandDisabled(locked, state.canDeleteRow)}
          textValue="行を削除"
        >
          <span className={menuCheckSlot} />
          行を削除
        </MenuItem>
        <Separator className={menuSeparator} />
        <MenuItem
          className={menuItem}
          id="add-column-before"
          isDisabled={commandDisabled(locked, state.canAddColumnBefore)}
          textValue="列を左に追加"
        >
          <span className={menuCheckSlot} />
          列を左に追加
        </MenuItem>
        <MenuItem
          className={menuItem}
          id="add-column-after"
          isDisabled={commandDisabled(locked, state.canAddColumnAfter)}
          textValue="列を右に追加"
        >
          <span className={menuCheckSlot} />
          列を右に追加
        </MenuItem>
        <MenuItem
          className={menuItem}
          id="delete-column"
          isDisabled={commandDisabled(locked, state.canDeleteColumn)}
          textValue="列を削除"
        >
          <span className={menuCheckSlot} />
          列を削除
        </MenuItem>
        <Separator className={menuSeparator} />
        <MenuItem
          className={menuItem}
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
          {state.inTableHeader ? (
            <span className={hiddenLabel}>（有効）</span>
          ) : null}
        </MenuItem>
        <MenuItem
          className={cx(menuItem, menuItemDanger)}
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

export const TableContextMenu = memo(TableContextMenuBase);

TableContextMenu.displayName = "TableContextMenu";
