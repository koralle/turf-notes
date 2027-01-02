import type { Editor } from "@tiptap/react";
import { Check, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import {
  Button as AriaButton,
  Menu as AriaMenu,
  MenuItem,
  MenuTrigger,
  Popover,
} from "react-aria-components";
import { cx } from "styled-system/css";

import {
  menuCheckSlot,
  menuItem,
  menuItemSelected,
  menuList,
  menuPopover,
} from "../../menu/styles";
import { blockMenuId } from "../block-type";
import { useMenuFocusRestore } from "../hooks/use-menu-focus-restore";
import type { ToolbarState } from "../toolbar-state";
import { ToolbarTooltip } from "../tooltip";
import { runBlockMenuAction } from "./commands";
import { BLOCK_MENU_ITEMS } from "./items";
import { blockChevron } from "./styles";

export interface BlockMenuProps {
  readonly ariaLabel?: string | undefined;
  readonly children: ReactNode;
  readonly className: string;
  readonly editor: Editor | null;
  readonly locked: boolean;
  readonly onRun: (command: () => void) => void;
  readonly state: ToolbarState;
  readonly tooltipLabel: string;
}

export const BlockMenu = ({
  ariaLabel,
  children,
  className,
  editor,
  locked,
  onRun,
  state,
  tooltipLabel,
}: BlockMenuProps) => {
  const { onOpenChange, runAction } = useMenuFocusRestore(editor);
  const activeId = blockMenuId(state.blockType);

  return (
    <ToolbarTooltip label={tooltipLabel} shortcut="">
      <MenuTrigger onOpenChange={onOpenChange}>
        <AriaButton
          {...(ariaLabel === undefined ? {} : { "aria-label": ariaLabel })}
          className={className}
          isDisabled={locked}
          type="button"
        >
          {children}
          <ChevronDown aria-hidden="true" className={blockChevron} size={14} />
        </AriaButton>
        <Popover className={menuPopover} placement="bottom start">
          <AriaMenu
            className={menuList}
            onAction={(key) => {
              if (editor === null) {
                return;
              }

              runAction(() => {
                onRun(() => {
                  runBlockMenuAction(editor, String(key));
                });
              });
            }}
            selectedKeys={activeId === null ? [] : [activeId]}
            selectionMode="single"
          >
            {BLOCK_MENU_ITEMS.map((item) => (
              <MenuItem
                className={cx(
                  menuItem,
                  item.id === activeId ? menuItemSelected : undefined
                )}
                id={item.id}
                key={item.id}
                textValue={item.label}
              >
                <span className={menuCheckSlot}>
                  {item.id === activeId ? (
                    <Check aria-hidden="true" size={16} />
                  ) : null}
                </span>
                {item.label}
              </MenuItem>
            ))}
          </AriaMenu>
        </Popover>
      </MenuTrigger>
    </ToolbarTooltip>
  );
};
