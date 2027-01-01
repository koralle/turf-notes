import type { Editor } from "@tiptap/react";
import {
  Bold,
  Code,
  Italic,
  List,
  ListOrdered,
  Redo2,
  TextQuote,
  Undo2,
} from "lucide-react";
import { memo, useCallback } from "react";
import { Toolbar } from "react-aria-components";
import { cx } from "styled-system/css";

import { composingNotice } from "../styles/status";
import { TableContextMenu } from "../table/table-context-menu";
import type { TableContextMenuControl } from "../table/use-table-context-menu";
import {
  blockTrigger,
  desktopToolbar,
  mobileBlockTrigger,
  mobileButton,
  mobileDock,
  mobileDockPanel,
  mobileRow,
  mobileRowDivider,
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

const PcToolbar = ({
  editor,
  locked,
  onOpenLink,
  onRequestDeleteTable,
  onRun,
  state,
}: {
  editor: Editor;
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
        isSelected={state.italic}
        label="斜体"
        onPress={() => {
          onRun(() => {
            editor.chain().toggleItalic().run();
          });
        }}
        shortcut={`${mod}I`}
      >
        <Italic aria-hidden="true" size={18} />
      </IconToggleButton>
      <IconToggleButton
        isDisabled={locked}
        isSelected={state.code}
        label="インラインコード"
        onPress={() => {
          onRun(() => {
            editor.chain().toggleCode().run();
          });
        }}
        shortcut={`${mod}E`}
      >
        <Code aria-hidden="true" size={18} />
      </IconToggleButton>
      <LinkButton
        className={toolbarButton}
        isActive={state.link}
        isDisabled={locked}
        onOpenLink={onOpenLink}
      />
    </div>
    <div className={toolbarGroup}>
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
      <IconToggleButton
        isDisabled={locked}
        isSelected={state.orderedList}
        label="番号付きリスト"
        onPress={() => {
          onRun(() => {
            editor.chain().toggleOrderedList().run();
          });
        }}
        shortcut={shifted("7")}
      >
        <ListOrdered aria-hidden="true" size={18} />
      </IconToggleButton>
      <IconToggleButton
        isDisabled={locked}
        isSelected={state.blockquote}
        label="引用"
        onPress={() => {
          onRun(() => {
            editor.chain().toggleBlockquote().run();
          });
        }}
        shortcut=""
      >
        <TextQuote aria-hidden="true" size={18} />
      </IconToggleButton>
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
  locked,
  onOpenLink,
  onRequestDeleteTable,
  onRun,
  state,
}: {
  editor: Editor;
  locked: boolean;
  onOpenLink: (trigger: Element | null) => void;
  onRequestDeleteTable: () => void;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => (
  <div className={mobileDock}>
    <Toolbar aria-label="書式" className={mobileDockPanel}>
      <div className={mobileRow}>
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
          isSelected={state.italic}
          label="斜体"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleItalic().run();
            });
          }}
          shortcut={`${mod}I`}
        >
          <Italic aria-hidden="true" size={18} />
        </IconToggleButton>
        <LinkButton
          className={mobileButton}
          isActive={state.link}
          isDisabled={locked}
          onOpenLink={onOpenLink}
        />
        <span className={toolbarSpacer} />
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
      </div>
      <div className={cx(mobileRow, mobileRowDivider)}>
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
        <IconToggleButton
          className={mobileButton}
          isDisabled={locked}
          isSelected={state.orderedList}
          label="番号付きリスト"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleOrderedList().run();
            });
          }}
          shortcut={shifted("7")}
        >
          <ListOrdered aria-hidden="true" size={18} />
        </IconToggleButton>
        <IconToggleButton
          className={mobileButton}
          isDisabled={locked}
          isSelected={state.blockquote}
          label="引用"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleBlockquote().run();
            });
          }}
          shortcut=""
        >
          <TextQuote aria-hidden="true" size={18} />
        </IconToggleButton>
        <IconToggleButton
          className={mobileButton}
          isDisabled={locked}
          isSelected={state.code}
          label="インラインコード"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleCode().run();
            });
          }}
          shortcut={`${mod}E`}
        >
          <Code aria-hidden="true" size={18} />
        </IconToggleButton>
        <MoreMenu
          editor={editor}
          items={MORE_MENU_ITEMS}
          locked={locked}
          onRun={onRun}
          state={state}
        />
        {state.inTable ? (
          <>
            <span className={toolbarSpacer} />
            <TableMenu
              editor={editor}
              locked={locked}
              onRequestDeleteTable={onRequestDeleteTable}
              onRun={onRun}
              state={state}
            />
          </>
        ) : null}
      </div>
    </Toolbar>
  </div>
);

const EditorControlsBase = ({
  disabled,
  editor,
  isComposing,
  onOpenLink,
  onRequestDeleteTable,
  tableMenu,
}: {
  disabled: boolean;
  editor: Editor;
  isComposing: boolean;
  onOpenLink: (trigger: Element | null) => void;
  onRequestDeleteTable: () => void;
  tableMenu: TableContextMenuControl;
}) => {
  const state = useToolbarState(editor);
  const locked = isToolbarLocked(editor, disabled, isComposing);

  const onRun = useCallback(
    (command: () => void) => {
      runEditorCommand(editor, disabled, isComposing, command);
    },
    [disabled, editor, isComposing]
  );

  const toolbarProps = {
    editor,
    locked,
    onOpenLink,
    onRequestDeleteTable,
    onRun,
    state,
  };

  return (
    <>
      <MobileToolbar {...toolbarProps} />
      <PcToolbar {...toolbarProps} />
      {isComposing && !disabled ? (
        <output className={composingNotice}>
          変換中は書式を変更できません
        </output>
      ) : null}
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
