import type { Editor } from "@tiptap/react";
import { Check, Ellipsis } from "lucide-react";
import {
  Button as AriaButton,
  Menu as AriaMenu,
  MenuItem,
  MenuTrigger,
  Popover,
} from "react-aria-components";

import { hiddenLabel } from "../../../../styles";
import {
  menuCheckSlot,
  menuItem,
  menuList,
  menuPopover,
} from "../../menu/styles";
import { toolbarButton } from "../button/styles";
import { useMenuFocusRestore } from "../hooks/use-menu-focus-restore";
import { runMoreMenuAction } from "../toolbar-commands";
import { moreItemChecked } from "../toolbar-state";
import type { ToolbarState } from "../toolbar-state";
import { ToolbarTooltip } from "../tooltip";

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
        <Popover className={menuPopover} placement="bottom start">
          <AriaMenu
            className={menuList}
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
                className={menuItem}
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
