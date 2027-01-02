import type { Editor } from "@tiptap/react";
import { Check, ChevronDown } from "lucide-react";
import {
  Button as AriaButton,
  Menu as AriaMenu,
  MenuItem,
  MenuTrigger,
  Popover,
} from "react-aria-components";
import { cx } from "styled-system/css";

import { hiddenLabel } from "../../../../styles";
import {
  menuCheckSlot,
  menuItem,
  menuItemDanger,
  menuList,
  menuPopover,
} from "../../menu/styles";
import { runTableContextAction } from "../../table/table-commands";
import { useMenuFocusRestore } from "../hooks/use-menu-focus-restore";
import { commandDisabled } from "../toolbar-guards";
import type { ToolbarState } from "../toolbar-state";
import { ToolbarTooltip } from "../tooltip";
import { TABLE_MENU_ITEMS } from "./items";
import { tableContextButton } from "./styles";

export interface TableMenuProps {
  readonly editor: Editor | null;
  readonly locked: boolean;
  readonly onRequestDeleteTable: () => void;
  readonly onRun: (command: () => void) => void;
  readonly state: ToolbarState;
}

export const TableMenu = ({
  editor,
  locked,
  onRequestDeleteTable,
  onRun,
  state,
}: TableMenuProps) => {
  const { onOpenChange, runAction } = useMenuFocusRestore(editor);

  return (
    <ToolbarTooltip label="表の操作" shortcut="">
      <MenuTrigger onOpenChange={onOpenChange}>
        <AriaButton
          aria-label="表の操作"
          className={tableContextButton}
          isDisabled={locked}
          type="button"
        >
          <span>表</span>
          <ChevronDown aria-hidden="true" size={14} />
        </AriaButton>
        <Popover className={menuPopover} placement="bottom start">
          <AriaMenu
            className={menuList}
            onAction={(key) => {
              if (key === "delete") {
                onRequestDeleteTable();

                return;
              }

              if (editor === null) {
                return;
              }

              runAction(() => {
                onRun(() => {
                  runTableContextAction(editor, String(key));
                });
              });
            }}
          >
            {TABLE_MENU_ITEMS.map((item) => (
              <MenuItem
                className={menuItem}
                id={item.id}
                isDisabled={commandDisabled(locked, state[item.disabledKey])}
                key={item.id}
                textValue={item.label}
              >
                <span className={menuCheckSlot} />
                {item.label}
              </MenuItem>
            ))}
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
              id="delete"
              isDisabled={commandDisabled(locked, state.canDeleteTable)}
              textValue="表を削除"
            >
              <span className={menuCheckSlot} />
              表を削除
            </MenuItem>
          </AriaMenu>
        </Popover>
      </MenuTrigger>
    </ToolbarTooltip>
  );
};
