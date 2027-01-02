import type { Editor } from "@tiptap/react";
import {
  Check,
  ChevronDown,
  Heading1,
  Heading2,
  Heading3,
  Pilcrow,
} from "lucide-react";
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
import { useMenuFocusRestore } from "../hooks/use-menu-focus-restore";
import { runBlockMenuAction } from "../toolbar-commands";
import { BLOCK_MENU_ITEMS } from "../toolbar-items";
import { blockLabel, blockMenuId } from "../toolbar-state";
import type { ToolbarState } from "../toolbar-state";
import { ToolbarTooltip } from "../tooltip";
import { blockChevron } from "./styles";

const BlockIcon = ({ blockType }: { blockType: ToolbarState["blockType"] }) => {
  if (blockType === "paragraph") {
    return <Pilcrow aria-hidden="true" size={18} />;
  }

  if (blockType === "h1") {
    return <Heading1 aria-hidden="true" size={18} />;
  }

  if (blockType === "h3") {
    return <Heading3 aria-hidden="true" size={18} />;
  }

  return <Heading2 aria-hidden="true" size={18} />;
};

export const BlockMenu = ({
  className,
  compact = false,
  editor,
  locked,
  onRun,
  state,
}: {
  className: string;
  compact?: boolean;
  editor: Editor | null;
  locked: boolean;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => {
  const { onOpenChange, runAction } = useMenuFocusRestore(editor);
  const activeId = blockMenuId(state.blockType);
  const label = blockLabel(state.blockType);

  return (
    <ToolbarTooltip
      label={compact ? `見出しレベル: ${label}` : "見出しレベル"}
      shortcut=""
    >
      <MenuTrigger onOpenChange={onOpenChange}>
        <AriaButton
          {...(compact ? { "aria-label": `見出しレベル: ${label}` } : {})}
          className={className}
          isDisabled={locked}
          type="button"
        >
          {compact ? (
            <BlockIcon blockType={state.blockType} />
          ) : (
            <span>{label}</span>
          )}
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
