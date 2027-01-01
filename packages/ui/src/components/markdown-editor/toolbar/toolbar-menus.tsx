import type { Editor } from "@tiptap/react";
import {
  Check,
  ChevronDown,
  Ellipsis,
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

import { hiddenLabel } from "../../../styles";
import {
  menuCheckSlot,
  toolbarMenuItem,
  toolbarMenuItemDanger,
  toolbarMenuItemSelected,
  toolbarMenuList,
  toolbarMenuPopover,
} from "../styles/menu";
import { runTableContextAction } from "../table/table-commands";
import { blockChevron, tableContextButton, toolbarButton } from "./styles";
import { ToolbarTooltip } from "./toolbar-buttons";
import {
  commandDisabled,
  runBlockMenuAction,
  runMoreMenuAction,
} from "./toolbar-commands";
import { BLOCK_MENU_ITEMS, TABLE_MENU_ITEMS } from "./toolbar-items";
import { blockLabel, blockMenuId, moreItemChecked } from "./toolbar-state";
import type { ToolbarState } from "./toolbar-state";
import { useMenuFocusRestore } from "./use-menu-focus-restore";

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
        <Popover className={toolbarMenuPopover} placement="bottom start">
          <AriaMenu
            className={toolbarMenuList}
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
                  toolbarMenuItem,
                  item.id === activeId ? toolbarMenuItemSelected : undefined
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

export const MoreMenu = ({
  editor,
  items,
  locked,
  onRun,
  state,
}: {
  editor: Editor | null;
  items: readonly { id: string; label: string }[];
  locked: boolean;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => {
  const { onOpenChange, runAction } = useMenuFocusRestore(editor);

  return (
    <ToolbarTooltip label="その他の書式" shortcut="">
      <MenuTrigger onOpenChange={onOpenChange}>
        <AriaButton
          aria-label="その他の書式"
          className={toolbarButton}
          isDisabled={locked}
          type="button"
        >
          <Ellipsis aria-hidden="true" size={18} />
        </AriaButton>
        <Popover className={toolbarMenuPopover} placement="bottom start">
          <AriaMenu
            className={toolbarMenuList}
            onAction={(key) => {
              if (editor === null) {
                return;
              }

              runAction(() => {
                onRun(() => {
                  runMoreMenuAction(editor, String(key));
                });
              });
            }}
          >
            {items.map((item) => (
              <MenuItem
                className={toolbarMenuItem}
                id={item.id}
                key={item.id}
                textValue={item.label}
              >
                <span className={menuCheckSlot}>
                  {moreItemChecked(state, item.id) ? (
                    <Check aria-hidden="true" size={16} />
                  ) : null}
                </span>
                {item.label}
                {moreItemChecked(state, item.id) ? (
                  <span className={hiddenLabel}>（有効）</span>
                ) : null}
              </MenuItem>
            ))}
          </AriaMenu>
        </Popover>
      </MenuTrigger>
    </ToolbarTooltip>
  );
};

export const TableMenu = ({
  editor,
  locked,
  onRequestDeleteTable,
  onRun,
  state,
}: {
  editor: Editor | null;
  locked: boolean;
  onRequestDeleteTable: () => void;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => {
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
        <Popover className={toolbarMenuPopover} placement="bottom start">
          <AriaMenu
            className={toolbarMenuList}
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
                className={toolbarMenuItem}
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
              {state.inTableHeader ? (
                <span className={hiddenLabel}>（有効）</span>
              ) : null}
            </MenuItem>
            <MenuItem
              className={cx(toolbarMenuItem, toolbarMenuItemDanger)}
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
