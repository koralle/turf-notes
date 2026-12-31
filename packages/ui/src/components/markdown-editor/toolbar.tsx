import type { Editor } from "@tiptap/react";
import {
  Bold,
  Check,
  ChevronDown,
  Code,
  Ellipsis,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link,
  List,
  ListOrdered,
  Pilcrow,
  Redo2,
  TextQuote,
  Undo2,
} from "lucide-react";
import type { ReactNode } from "react";
import { useRef } from "react";
import {
  Button as AriaButton,
  Menu as AriaMenu,
  MenuItem,
  MenuTrigger,
  Popover,
  ToggleButton,
  Toolbar,
  Tooltip,
  TooltipTrigger,
} from "react-aria-components";
import { cx } from "styled-system/css";

import { hiddenLabel } from "../../styles";
import {
  commandDisabled,
  isToolbarLocked,
  runBlockMenuAction,
  runEditorCommand,
  runMoreMenuAction,
  runTableContextAction,
} from "./commands";
import {
  blockChevron,
  blockTrigger,
  composingNotice,
  desktopToolbar,
  menuCheckSlot,
  mobileBlockTrigger,
  mobileButton,
  mobileDock,
  mobileDockPanel,
  mobileRow,
  mobileRowDivider,
  tableContextButton,
  toolbarButton,
  toolbarButtonSelected,
  toolbarGroup,
  toolbarMenuItem,
  toolbarMenuItemDanger,
  toolbarMenuItemSelected,
  toolbarMenuList,
  toolbarMenuPopover,
  toolbarSpacer,
  toolbarTooltip,
  toolbarTooltipShortcut,
} from "./styles";
import { TableContextMenu } from "./table-context-menu";
import {
  blockMenuId,
  blockLabel,
  moreItemChecked,
  useToolbarState,
} from "./toolbar-state";
import type { ToolbarState } from "./toolbar-state";
import { useMenuFocusRestore } from "./use-menu-focus-restore";
import type { TableContextMenuControl } from "./use-table-context-menu";

const isApplePlatform =
  typeof navigator !== "undefined" &&
  /mac|iphone|ipad|ipod/iu.test(navigator.platform || navigator.userAgent);

/** ショートカット表記の修飾キー。Ctrl 環境では Ctrl+ に読み替える。 */
const mod = isApplePlatform ? "⌘" : "Ctrl+";

const shifted = (key: string): string =>
  isApplePlatform ? `⌘⇧${key}` : `Ctrl+Shift+${key}`;

const BLOCK_MENU_ITEMS = [
  { id: "paragraph", label: "本文" },
  { id: "h1", label: "見出し1" },
  { id: "h2", label: "見出し2" },
  { id: "h3", label: "見出し3" },
] as const;

const MORE_MENU_ITEMS = [
  { id: "strike", label: "取り消し線" },
  { id: "codeBlock", label: "コードブロック" },
  { id: "hr", label: "区切り線" },
  { id: "table", label: "表を挿入" },
] as const;

const TABLE_MENU_ITEMS = [
  {
    id: "add-row-before",
    label: "行を上に追加",
    disabledKey: "canAddRowBefore",
  },
  { id: "add-row-after", label: "行を下に追加", disabledKey: "canAddRowAfter" },
  { id: "delete-row", label: "行を削除", disabledKey: "canDeleteRow" },
  {
    id: "add-column-before",
    label: "列を左に追加",
    disabledKey: "canAddColumnBefore",
  },
  {
    id: "add-column-after",
    label: "列を右に追加",
    disabledKey: "canAddColumnAfter",
  },
  { id: "delete-column", label: "列を削除", disabledKey: "canDeleteColumn" },
] as const;

const keepFocus = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

const ToolbarTooltip = ({
  children,
  label,
  shortcut,
}: {
  children: ReactNode;
  label: string;
  shortcut: string;
}) => (
  <TooltipTrigger delay={300}>
    {children}
    <Tooltip className={toolbarTooltip} offset={6} placement="top">
      {label}
      <span className={toolbarTooltipShortcut}>{shortcut}</span>
    </Tooltip>
  </TooltipTrigger>
);

const IconToggleButton = ({
  children,
  className = toolbarButton,
  isDisabled,
  isSelected,
  label,
  onPress,
  shortcut,
}: {
  children: ReactNode;
  className?: string;
  isDisabled: boolean;
  isSelected: boolean;
  label: string;
  onPress: () => void;
  shortcut: string;
}) => (
  <ToolbarTooltip label={label} shortcut={shortcut}>
    <ToggleButton
      aria-label={label}
      className={className}
      isDisabled={isDisabled}
      isSelected={isSelected}
      onMouseDown={keepFocus}
      onPress={onPress}
    >
      {children}
    </ToggleButton>
  </ToolbarTooltip>
);

const IconActionButton = ({
  children,
  className = toolbarButton,
  isDisabled,
  label,
  onPress,
  shortcut,
}: {
  children: ReactNode;
  className?: string;
  isDisabled: boolean;
  label: string;
  onPress: () => void;
  shortcut: string;
}) => (
  <ToolbarTooltip label={label} shortcut={shortcut}>
    <AriaButton
      aria-label={label}
      className={className}
      isDisabled={isDisabled}
      onMouseDown={keepFocus}
      onPress={onPress}
      type="button"
    >
      {children}
    </AriaButton>
  </ToolbarTooltip>
);

const LinkButton = ({
  className,
  isActive,
  isDisabled,
  onOpenLink,
}: {
  className: string;
  isActive: boolean;
  isDisabled: boolean;
  onOpenLink: (trigger: Element | null) => void;
}) => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <ToolbarTooltip label="リンク" shortcut={`${mod}K`}>
      <AriaButton
        aria-label="リンク"
        aria-pressed={isActive}
        className={cx(className, isActive ? toolbarButtonSelected : undefined)}
        isDisabled={isDisabled}
        onMouseDown={keepFocus}
        onPress={() => {
          onOpenLink(ref.current);
        }}
        ref={ref}
        type="button"
      >
        <Link aria-hidden="true" size={18} />
      </AriaButton>
    </ToolbarTooltip>
  );
};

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

const BlockMenu = ({
  className,
  compact = false,
  editor,
  locked,
  onRun,
  state,
}: {
  className: string;
  compact?: boolean;
  editor: Editor;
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

const MoreMenu = ({
  editor,
  items,
  locked,
  onRun,
  state,
}: {
  editor: Editor;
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

const TableMenu = ({
  editor,
  locked,
  onRequestDeleteTable,
  onRun,
  state,
}: {
  editor: Editor;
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

export const EditorControls = ({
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

  const onRun = (command: () => void) => {
    runEditorCommand(editor, disabled, isComposing, command);
  };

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
