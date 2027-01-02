import { Bold, List, Redo2, Undo2 } from "lucide-react";
import { Toolbar } from "react-aria-components";
import { cx } from "styled-system/css";

import { BlockMenu } from "../block-menu";
import { blockTrigger } from "../block-menu/styles";
import { blockLabel } from "../block-type";
import { toolbarButton } from "../button/styles";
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
  desktopToolbar,
  pcImeSlot,
  toolbarGroup,
  toolbarSpacer,
} from "./styles";

export const PcToolbar = ({
  editor,
  imeBadge: imeBadgeNode,
  locked,
  onOpenLink,
  onRequestDeleteTable,
  onRun,
  state,
}: ToolbarCommonProps) => (
  <Toolbar aria-label="書式" className={desktopToolbar}>
    <BlockMenu
      className={blockTrigger}
      editor={editor}
      locked={locked}
      onRun={onRun}
      state={state}
      tooltipLabel="見出しレベル"
    >
      <span>{blockLabel(state.blockType)}</span>
    </BlockMenu>
    <div className={toolbarGroup}>
      <IconToggleButton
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
        className={toolbarButton}
        isActive={state.link}
        isDisabled={locked}
        onOpenLink={onOpenLink}
      />
    </div>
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
    <div className={cx(toolbarGroup, toolbarSpacer)}>
      <span className={pcImeSlot}>{imeBadgeNode}</span>
      <IconActionButton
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
    </div>
  </Toolbar>
);
