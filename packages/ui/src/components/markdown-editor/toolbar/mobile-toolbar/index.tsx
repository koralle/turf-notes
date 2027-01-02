import { Bold, List, Redo2, Undo2 } from "lucide-react";
import { Toolbar } from "react-aria-components";

import { BlockIcon } from "../block-icon";
import { BlockMenu } from "../block-menu";
import { mobileBlockTrigger } from "../block-menu/styles";
import { blockLabel } from "../block-type";
import { IconActionButton } from "../icon-action-button";
import { IconToggleButton } from "../icon-toggle-button";
import { LinkButton } from "../link-button";
import { MoreMenu } from "../more-menu";
import { MORE_MENU_ITEMS } from "../more-menu/items";
import { mod, shifted } from "../shortcuts";
import { TableMenu } from "../table-menu";
import { commandDisabled } from "../toolbar-guards";
import type { ToolbarCommonProps } from "../types";
import {
  mobileButton,
  mobileImeSlot,
  mobileToolbarRow,
  mobileToolbarTrack,
} from "./styles";

export const MobileToolbar = ({
  editor,
  imeBadge: imeBadgeNode,
  locked,
  onOpenLink,
  onRequestDeleteTable,
  onRun,
  state,
}: ToolbarCommonProps) => {
  const label = blockLabel(state.blockType);

  return (
    <div className={mobileToolbarRow}>
      <Toolbar aria-label="書式" className={mobileToolbarTrack}>
        <BlockMenu
          ariaLabel={`見出しレベル: ${label}`}
          className={mobileBlockTrigger}
          editor={editor}
          locked={locked}
          onRun={onRun}
          state={state}
          tooltipLabel={`見出しレベル: ${label}`}
        >
          <BlockIcon blockType={state.blockType} />
        </BlockMenu>
        <IconToggleButton
          className={mobileButton}
          isDisabled={locked}
          isSelected={state.bold}
          label="太字"
          onPress={() => {
            onRun(() => {
              editor?.chain().toggleBold().run();
            });
          }}
          shortcut={`${mod}B`}
        >
          <Bold aria-hidden="true" size={18} />
        </IconToggleButton>
        <IconToggleButton
          className={mobileButton}
          isDisabled={locked}
          isSelected={state.bulletList}
          label="箇条書き"
          onPress={() => {
            onRun(() => {
              editor?.chain().toggleBulletList().run();
            });
          }}
          shortcut={shifted("8")}
        >
          <List aria-hidden="true" size={18} />
        </IconToggleButton>
        <LinkButton
          className={mobileButton}
          isActive={state.link}
          isDisabled={locked}
          onOpenLink={onOpenLink}
        />
        <MoreMenu
          editor={editor}
          items={MORE_MENU_ITEMS}
          locked={locked}
          onRun={onRun}
          state={state}
        />
        {state.inTable && editor !== null ? (
          <TableMenu
            editor={editor}
            locked={locked}
            onRequestDeleteTable={onRequestDeleteTable}
            onRun={onRun}
            state={state}
          />
        ) : null}
        <IconActionButton
          className={mobileButton}
          isDisabled={commandDisabled(locked, state.canUndo)}
          label="元に戻す"
          onPress={() => {
            onRun(() => {
              editor?.chain().undo().run();
            });
          }}
          shortcut={`${mod}Z`}
        >
          <Undo2 aria-hidden="true" size={18} />
        </IconActionButton>
        <IconActionButton
          className={mobileButton}
          isDisabled={commandDisabled(locked, state.canRedo)}
          label="やり直す"
          onPress={() => {
            onRun(() => {
              editor?.chain().redo().run();
            });
          }}
          shortcut={shifted("Z")}
        >
          <Redo2 aria-hidden="true" size={18} />
        </IconActionButton>
      </Toolbar>
      <span className={mobileImeSlot}>{imeBadgeNode}</span>
    </div>
  );
};
