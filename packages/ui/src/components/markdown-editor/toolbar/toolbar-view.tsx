import type { Editor } from "@tiptap/react";
import { Bold, List, Redo2, Undo2 } from "lucide-react";
import type { ReactNode } from "react";
import { Toolbar } from "react-aria-components";
import { createPortal } from "react-dom";
import { cx } from "styled-system/css";

import { TableContextMenu } from "../table/table-context-menu";
import type { TableContextMenuControl } from "../table/use-table-context-menu";
import {
  blockTrigger,
  desktopToolbar,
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
import { commandDisabled } from "./toolbar-commands";
import { MORE_MENU_ITEMS, mod, shifted } from "./toolbar-items";
import { BlockMenu, MoreMenu, TableMenu } from "./toolbar-menus";
import { defaultToolbarState } from "./toolbar-state";
import type { ToolbarState } from "./toolbar-state";

export interface ToolbarCommonProps {
  editor: Editor | null;
  imeBadge: ReactNode;
  locked: boolean;
  onOpenLink: (trigger: Element | null) => void;
  onRequestDeleteTable: () => void;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}

const mountMobileToolbar = (
  mobile: ReactNode,
  container: HTMLElement | null | undefined
): ReactNode => {
  if (container === undefined) {
    return mobile;
  }

  if (container === null) {
    return null;
  }

  return createPortal(mobile, container);
};

const PcToolbar = ({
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
    />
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

const MobileToolbar = ({
  editor,
  imeBadge: imeBadgeNode,
  locked,
  onOpenLink,
  onRequestDeleteTable,
  onRun,
  state,
}: ToolbarCommonProps) => (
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

export const EditorControlsView = ({
  editor,
  imeBadge,
  locked,
  mobileToolbarContainer,
  onOpenLink,
  onRequestDeleteTable,
  onRun,
  state,
  tableMenu,
}: ToolbarCommonProps & {
  mobileToolbarContainer?: HTMLElement | null | undefined;
  tableMenu?: TableContextMenuControl | undefined;
}) => {
  const toolbarProps = {
    editor,
    imeBadge,
    locked,
    onOpenLink,
    onRequestDeleteTable,
    onRun,
    state,
  };

  return (
    <>
      {mountMobileToolbar(
        <MobileToolbar {...toolbarProps} />,
        mobileToolbarContainer
      )}
      <PcToolbar {...toolbarProps} />
      {editor === null || tableMenu === undefined ? null : (
        <TableContextMenu
          control={tableMenu}
          editor={editor}
          locked={locked}
          onRequestDeleteTable={onRequestDeleteTable}
          onRun={onRun}
          state={state}
        />
      )}
    </>
  );
};

/* v8 ignore next -- @preserve 無効状態のツールバーからは操作が起きない */
const noop = (): void => {
  // エディタ生成前は操作しない。
};

const staticToolbarProps: ToolbarCommonProps = {
  editor: null,
  imeBadge: null,
  locked: true,
  onOpenLink: noop,
  onRequestDeleteTable: noop,
  onRun: noop,
  state: defaultToolbarState,
};

/** エディタ生成前でも、実物と同じ無効状態のツールバーを描く。 */
export const StaticEditorControls = ({
  mobileToolbarContainer,
}: {
  mobileToolbarContainer?: HTMLElement | null | undefined;
}) => (
  <EditorControlsView
    {...staticToolbarProps}
    mobileToolbarContainer={mobileToolbarContainer}
  />
);

/** モバイル書式バーの受け皿ができるまで、受け皿側に描く無効状態のツールバー。 */
export const StaticMobileToolbar = () => (
  <MobileToolbar {...staticToolbarProps} />
);
