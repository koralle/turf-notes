import type { Editor } from "@tiptap/react";
import { Bold, List, Lock, Redo2, Undo2 } from "lucide-react";
import type { ReactNode } from "react";
import { memo, useCallback } from "react";
import { Toolbar } from "react-aria-components";
import { createPortal } from "react-dom";
import { cx } from "styled-system/css";

import { hiddenLabel } from "../../../styles";
import { TableContextMenu } from "../table/table-context-menu";
import type { TableContextMenuControl } from "../table/use-table-context-menu";
import {
  blockTrigger,
  desktopToolbar,
  imeBadge,
  mobileBlockTrigger,
  mobileButton,
  mobileImeSlot,
  mobileToolbarRow,
  mobileToolbarTrack,
  pcImeSlot,
  toolbarButton,
  toolbarGroup,
  toolbarSpacer,
} from "./styles";
import {
  IconActionButton,
  IconToggleButton,
  LinkButton,
} from "./toolbar-buttons";
import {
  commandDisabled,
  isToolbarLocked,
  runEditorCommand,
} from "./toolbar-commands";
import { MORE_MENU_ITEMS, mod, shifted } from "./toolbar-items";
import { BlockMenu, MoreMenu, TableMenu } from "./toolbar-menus";
import { useToolbarState } from "./toolbar-state";
import type { ToolbarState } from "./toolbar-state";

const ImeBadge = () => (
  <span className={imeBadge}>
    <Lock aria-hidden="true" size={12} />
    <span aria-hidden="true">変換中</span>
    <span className={hiddenLabel}>変換中は書式を変更できません</span>
  </span>
);

const PcToolbar = ({
  editor,
  imeBadge: imeBadgeNode,
  locked,
  onOpenLink,
  onRequestDeleteTable,
  onRun,
  state,
}: {
  editor: Editor;
  imeBadge: ReactNode;
  locked: boolean;
  onOpenLink: (trigger: Element | null) => void;
  onRequestDeleteTable: () => void;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => (
  <Toolbar aria-label="書式" className={desktopToolbar}>
    <BlockMenu
      className={blockTrigger}
      editor={editor}
      locked={locked}
      onRun={onRun}
      state={state}
    />
    <div className={toolbarGroup}>
      <IconToggleButton
        isDisabled={locked}
        isSelected={state.bold}
        label="太字"
        onPress={() => {
          onRun(() => {
            editor.chain().toggleBold().run();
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
            editor.chain().toggleBulletList().run();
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
    {state.inTable ? (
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
            editor.chain().undo().run();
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
            editor.chain().redo().run();
          });
        }}
        shortcut={shifted("Z")}
      >
        <Redo2 aria-hidden="true" size={18} />
      </IconActionButton>
    </div>
  </Toolbar>
);

const MobileToolbar = ({
  editor,
  imeBadge: imeBadgeNode,
  locked,
  onOpenLink,
  onRequestDeleteTable,
  onRun,
  state,
}: {
  editor: Editor;
  imeBadge: ReactNode;
  locked: boolean;
  onOpenLink: (trigger: Element | null) => void;
  onRequestDeleteTable: () => void;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => (
  <div className={mobileToolbarRow}>
    <Toolbar aria-label="書式" className={mobileToolbarTrack}>
      <BlockMenu
        className={mobileBlockTrigger}
        compact
        editor={editor}
        locked={locked}
        onRun={onRun}
        state={state}
      />
      <IconToggleButton
        className={mobileButton}
        isDisabled={locked}
        isSelected={state.bold}
        label="太字"
        onPress={() => {
          onRun(() => {
            editor.chain().toggleBold().run();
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
            editor.chain().toggleBulletList().run();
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
      {state.inTable ? (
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
            editor.chain().undo().run();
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
            editor.chain().redo().run();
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

const EditorControlsBase = ({
  disabled,
  editor,
  isComposing,
  mobileToolbarContainer,
  onOpenLink,
  onRequestDeleteTable,
  tableMenu,
}: {
  disabled: boolean;
  editor: Editor;
  isComposing: boolean;
  mobileToolbarContainer?: HTMLElement | undefined;
  onOpenLink: (trigger: Element | null) => void;
  onRequestDeleteTable: () => void;
  tableMenu: TableContextMenuControl;
}) => {
  const state = useToolbarState(editor);
  const locked = isToolbarLocked(editor, disabled, isComposing);
  const imeBadgeNode = isComposing && !disabled ? <ImeBadge /> : null;

  const onRun = useCallback(
    (command: () => void) => {
      runEditorCommand(editor, disabled, isComposing, command);
    },
    [disabled, editor, isComposing]
  );

  const toolbarProps = {
    editor,
    imeBadge: imeBadgeNode,
    locked,
    onOpenLink,
    onRequestDeleteTable,
    onRun,
    state,
  };

  const mobileToolbar = <MobileToolbar {...toolbarProps} />;

  return (
    <>
      {mobileToolbarContainer === undefined
        ? mobileToolbar
        : createPortal(mobileToolbar, mobileToolbarContainer)}
      <PcToolbar {...toolbarProps} />
      <TableContextMenu
        control={tableMenu}
        editor={editor}
        locked={locked}
        onRequestDeleteTable={onRequestDeleteTable}
        onRun={onRun}
        state={state}
      />
    </>
  );
};

export const EditorControls = memo(EditorControlsBase);

EditorControls.displayName = "EditorControls";
