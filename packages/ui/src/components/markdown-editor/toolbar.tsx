import type { Editor } from "@tiptap/react";
import {
  Bold,
  Check,
  ChevronDown,
  Code,
  Ellipsis,
  Italic,
  Link,
  List,
  ListOrdered,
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

import {
  commandDisabled,
  isToolbarLocked,
  runBlockMenuAction,
  runEditorCommand,
  runMoreMenuAction,
  runTableMenuAction,
} from "./commands";
import {
  blockChevron,
  blockTrigger,
  desktopToolbar,
  menuCheckSlot,
  mobileBar,
  mobileBarWrap,
  mobileButton,
  mobileFixedGroup,
  mobileScrollGroup,
  mobileTableBand,
  mobileTableButton,
  mobileTableDangerButton,
  mobileTableLabel,
  mobileTextButton,
  tableContextButton,
  toolbarButton,
  toolbarButtonSelected,
  toolbarGroup,
  toolbarMenuItem,
  toolbarMenuItemDanger,
  toolbarMenuItemSelected,
  toolbarMenuList,
  toolbarMenuPopover,
  toolbarSeparator,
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
];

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
  isDisabled,
  isSelected,
  label,
  onPress,
  shortcut,
}: {
  children: ReactNode;
  isDisabled: boolean;
  isSelected: boolean;
  label: string;
  onPress: () => void;
  shortcut: string;
}) => (
  <ToolbarTooltip label={label} shortcut={shortcut}>
    <ToggleButton
      aria-label={label}
      className={toolbarButton}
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
  isDisabled,
  label,
  onPress,
  shortcut,
}: {
  children: ReactNode;
  isDisabled: boolean;
  label: string;
  onPress: () => void;
  shortcut: string;
}) => (
  <ToolbarTooltip label={label} shortcut={shortcut}>
    <AriaButton
      aria-label={label}
      className={toolbarButton}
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
    <ToolbarTooltip label="リンク" shortcut="⌘K">
      <AriaButton
        aria-label="リンク"
        className={cx(className, isActive ? toolbarButtonSelected : undefined)}
        isDisabled={isDisabled}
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

const BlockMenu = ({
  editor,
  locked,
  onRun,
  state,
}: {
  editor: Editor;
  locked: boolean;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => {
  const { onOpenChange, runAction } = useMenuFocusRestore(editor);
  const activeId = blockMenuId(state.blockType);

  return (
    <MenuTrigger onOpenChange={onOpenChange}>
      <AriaButton className={blockTrigger} isDisabled={locked} type="button">
        <span>{blockLabel(state.blockType)}</span>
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
  );
};

const MoreMenu = ({
  editor,
  locked,
  onRun,
  state,
}: {
  editor: Editor;
  locked: boolean;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => {
  const { onOpenChange, runAction } = useMenuFocusRestore(editor);

  return (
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
          {MORE_MENU_ITEMS.map((item) => (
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
            </MenuItem>
          ))}
        </AriaMenu>
      </Popover>
    </MenuTrigger>
  );
};

const TableMenu = ({
  editor,
  locked,
  onRun,
  state,
}: {
  editor: Editor;
  locked: boolean;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => {
  const { onOpenChange, runAction } = useMenuFocusRestore(editor);

  return (
    <MenuTrigger onOpenChange={onOpenChange}>
      <AriaButton
        aria-label="表の操作"
        className={tableContextButton}
        isDisabled={locked}
        type="button"
      >
        <span>表</span>
        <Ellipsis aria-hidden="true" size={16} />
        <ChevronDown aria-hidden="true" size={14} />
      </AriaButton>
      <Popover className={toolbarMenuPopover} placement="bottom start">
        <AriaMenu
          className={toolbarMenuList}
          onAction={(key) => {
            runAction(() => {
              onRun(() => {
                runTableMenuAction(editor, String(key));
              });
            });
          }}
        >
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
  );
};

const TableContextGroup = ({
  editor,
  locked,
  onRun,
  state,
}: {
  editor: Editor;
  locked: boolean;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => (
  <div className={toolbarGroup}>
    <AriaButton
      className={tableContextButton}
      isDisabled={commandDisabled(locked, state.canAddRow)}
      onMouseDown={keepFocus}
      onPress={() => {
        onRun(() => {
          editor.chain().addRowAfter().run();
        });
      }}
      type="button"
    >
      行を追加
    </AriaButton>
    <AriaButton
      className={tableContextButton}
      isDisabled={commandDisabled(locked, state.canAddColumn)}
      onMouseDown={keepFocus}
      onPress={() => {
        onRun(() => {
          editor.chain().addColumnAfter().run();
        });
      }}
      type="button"
    >
      列を追加
    </AriaButton>
    <AriaButton
      className={tableContextButton}
      isDisabled={commandDisabled(locked, state.canDeleteRow)}
      onMouseDown={keepFocus}
      onPress={() => {
        onRun(() => {
          editor.chain().deleteRow().run();
        });
      }}
      type="button"
    >
      行を削除
    </AriaButton>
    <AriaButton
      className={tableContextButton}
      isDisabled={commandDisabled(locked, state.canDeleteColumn)}
      onMouseDown={keepFocus}
      onPress={() => {
        onRun(() => {
          editor.chain().deleteColumn().run();
        });
      }}
      type="button"
    >
      列を削除
    </AriaButton>
    <TableMenu editor={editor} locked={locked} onRun={onRun} state={state} />
  </div>
);

const PcToolbar = ({
  editor,
  locked,
  onOpenLink,
  onRun,
  state,
}: {
  editor: Editor;
  locked: boolean;
  onOpenLink: (trigger: Element | null) => void;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => (
  <Toolbar aria-label="書式" className={desktopToolbar}>
    <BlockMenu editor={editor} locked={locked} onRun={onRun} state={state} />
    <span aria-hidden="true" className={toolbarSeparator} />
    {state.inTable ? (
      <TableContextGroup
        editor={editor}
        locked={locked}
        onRun={onRun}
        state={state}
      />
    ) : (
      <>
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
            shortcut="⌘B"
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
            shortcut="⌘I"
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
            shortcut="⌘E"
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
        <span aria-hidden="true" className={toolbarSeparator} />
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
            shortcut="⌘⇧8"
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
            shortcut="⌘⇧7"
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
        <MoreMenu editor={editor} locked={locked} onRun={onRun} state={state} />
      </>
    )}
    <div className={cx(toolbarGroup, toolbarSpacer)}>
      <IconActionButton
        isDisabled={commandDisabled(locked, state.canUndo)}
        label="元に戻す"
        onPress={() => {
          onRun(() => {
            editor.chain().undo().run();
          });
        }}
        shortcut="⌘Z"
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
        shortcut="⌘⇧Z"
      >
        <Redo2 aria-hidden="true" size={18} />
      </IconActionButton>
    </div>
  </Toolbar>
);

const MobileToggleButton = ({
  children,
  isDisabled,
  isSelected,
  label,
  onPress,
  text = false,
}: {
  children: ReactNode;
  isDisabled: boolean;
  isSelected: boolean;
  label: string;
  onPress: () => void;
  text?: boolean;
}) => (
  <ToggleButton
    aria-label={label}
    className={text ? mobileTextButton : mobileButton}
    isDisabled={isDisabled}
    isSelected={isSelected}
    onMouseDown={keepFocus}
    onPress={onPress}
  >
    {children}
  </ToggleButton>
);

const MobileLinkButton = ({
  isActive,
  isDisabled,
  onOpenLink,
}: {
  isActive: boolean;
  isDisabled: boolean;
  onOpenLink: (trigger: Element | null) => void;
}) => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <AriaButton
      aria-label="リンク"
      className={cx(mobileButton, isActive ? toolbarButtonSelected : undefined)}
      isDisabled={isDisabled}
      onPress={() => {
        onOpenLink(ref.current);
      }}
      ref={ref}
      type="button"
    >
      <Link aria-hidden="true" size={18} />
    </AriaButton>
  );
};

const MobileTableActions = ({
  editor,
  locked,
  onRun,
  state,
}: {
  editor: Editor;
  locked: boolean;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => (
  <Toolbar aria-label="表の操作" className={mobileTableBand}>
    <span className={mobileTableLabel}>表</span>
    <AriaButton
      className={mobileTableButton}
      isDisabled={commandDisabled(locked, state.canAddRow)}
      onMouseDown={keepFocus}
      onPress={() => {
        onRun(() => {
          editor.chain().addRowAfter().run();
        });
      }}
      type="button"
    >
      行を追加
    </AriaButton>
    <AriaButton
      className={mobileTableButton}
      isDisabled={commandDisabled(locked, state.canAddColumn)}
      onMouseDown={keepFocus}
      onPress={() => {
        onRun(() => {
          editor.chain().addColumnAfter().run();
        });
      }}
      type="button"
    >
      列を追加
    </AriaButton>
    <AriaButton
      className={mobileTableButton}
      isDisabled={commandDisabled(locked, state.canDeleteRow)}
      onMouseDown={keepFocus}
      onPress={() => {
        onRun(() => {
          editor.chain().deleteRow().run();
        });
      }}
      type="button"
    >
      行を削除
    </AriaButton>
    <AriaButton
      className={mobileTableButton}
      isDisabled={commandDisabled(locked, state.canDeleteColumn)}
      onMouseDown={keepFocus}
      onPress={() => {
        onRun(() => {
          editor.chain().deleteColumn().run();
        });
      }}
      type="button"
    >
      列を削除
    </AriaButton>
    <AriaButton
      className={mobileTableDangerButton}
      isDisabled={commandDisabled(locked, state.canDeleteTable)}
      onMouseDown={keepFocus}
      onPress={() => {
        onRun(() => {
          editor.chain().deleteTable().run();
        });
      }}
      type="button"
    >
      表を削除
    </AriaButton>
  </Toolbar>
);

const MobileToolbar = ({
  editor,
  locked,
  onOpenLink,
  onRun,
  state,
}: {
  editor: Editor;
  locked: boolean;
  onOpenLink: (trigger: Element | null) => void;
  onRun: (command: () => void) => void;
  state: ToolbarState;
}) => (
  <div className={mobileBarWrap}>
    <Toolbar aria-label="書式" className={mobileBar}>
      <div className={mobileScrollGroup}>
        <MobileToggleButton
          isDisabled={locked}
          isSelected={state.heading2}
          label="見出し"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleHeading({ level: 2 }).run();
            });
          }}
          text
        >
          見出し
        </MobileToggleButton>
        <MobileToggleButton
          isDisabled={locked}
          isSelected={state.bold}
          label="太字"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleBold().run();
            });
          }}
        >
          <Bold aria-hidden="true" size={18} />
        </MobileToggleButton>
        <MobileToggleButton
          isDisabled={locked}
          isSelected={state.bulletList}
          label="箇条書き"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleBulletList().run();
            });
          }}
        >
          <List aria-hidden="true" size={18} />
        </MobileToggleButton>
        <MobileToggleButton
          isDisabled={locked}
          isSelected={state.italic}
          label="斜体"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleItalic().run();
            });
          }}
        >
          <Italic aria-hidden="true" size={18} />
        </MobileToggleButton>
        <MobileToggleButton
          isDisabled={locked}
          isSelected={state.orderedList}
          label="番号付きリスト"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleOrderedList().run();
            });
          }}
        >
          <ListOrdered aria-hidden="true" size={18} />
        </MobileToggleButton>
        <MobileToggleButton
          isDisabled={locked}
          isSelected={state.blockquote}
          label="引用"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleBlockquote().run();
            });
          }}
        >
          <TextQuote aria-hidden="true" size={18} />
        </MobileToggleButton>
        <MobileToggleButton
          isDisabled={locked}
          isSelected={state.code}
          label="インラインコード"
          onPress={() => {
            onRun(() => {
              editor.chain().toggleCode().run();
            });
          }}
        >
          <Code aria-hidden="true" size={18} />
        </MobileToggleButton>
      </div>
      <div className={mobileFixedGroup}>
        <MobileLinkButton
          isActive={state.link}
          isDisabled={locked}
          onOpenLink={onOpenLink}
        />
        <AriaButton
          aria-label="元に戻す"
          className={mobileButton}
          isDisabled={commandDisabled(locked, state.canUndo)}
          onMouseDown={keepFocus}
          onPress={() => {
            onRun(() => {
              editor.chain().undo().run();
            });
          }}
          type="button"
        >
          <Undo2 aria-hidden="true" size={18} />
        </AriaButton>
      </div>
    </Toolbar>
    {state.inTable ? (
      <MobileTableActions
        editor={editor}
        locked={locked}
        onRun={onRun}
        state={state}
      />
    ) : null}
  </div>
);

export const EditorControls = ({
  disabled,
  editor,
  isComposing,
  onOpenLink,
  tableMenu,
}: {
  disabled: boolean;
  editor: Editor;
  isComposing: boolean;
  onOpenLink: (trigger: Element | null) => void;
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
    onRun,
    state,
  };

  return (
    <>
      <MobileToolbar {...toolbarProps} />
      <PcToolbar {...toolbarProps} />
      <TableContextMenu
        control={tableMenu}
        editor={editor}
        locked={locked}
        onRun={onRun}
        state={state}
      />
    </>
  );
};
