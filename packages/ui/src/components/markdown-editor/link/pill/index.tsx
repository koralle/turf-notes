import type { Editor } from "@tiptap/react";
import type { BubbleMenuProps } from "@tiptap/react/menus";
import { BubbleMenu } from "@tiptap/react/menus";
import type { RefObject } from "react";
import { memo } from "react";
import { Toolbar } from "react-aria-components";

import { Button } from "../../../button";
import { LINK_BUBBLE_OPTIONS, LINK_MENU_KEY } from "./bubble-options";
import { linkPill, linkPillToolbar } from "./styles";

const keepFocus = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

export interface LinkPillProps {
  readonly editor: Editor;
  readonly getReferencedVirtualElement: NonNullable<
    BubbleMenuProps["getReferencedVirtualElement"]
  >;
  readonly onEdit: () => void;
  readonly onOpen: () => void;
  readonly onRemove: () => void;
  readonly pillElementRef: RefObject<HTMLDivElement | null>;
  readonly shouldShow: NonNullable<BubbleMenuProps["shouldShow"]>;
}

const LinkPillBase = ({
  editor,
  getReferencedVirtualElement,
  onEdit,
  onOpen,
  onRemove,
  pillElementRef,
  shouldShow,
}: LinkPillProps) => (
  <BubbleMenu
    className={linkPill}
    editor={editor}
    getReferencedVirtualElement={getReferencedVirtualElement}
    options={LINK_BUBBLE_OPTIONS}
    pluginKey={LINK_MENU_KEY}
    ref={pillElementRef}
    shouldShow={shouldShow}
    updateDelay={0}
  >
    <Toolbar aria-label="リンク操作" className={linkPillToolbar}>
      <Button
        onMouseDown={keepFocus}
        onPress={onOpen}
        size="sm"
        variant="ghost"
      >
        開く
      </Button>
      <Button
        onMouseDown={keepFocus}
        onPress={onEdit}
        size="sm"
        variant="ghost"
      >
        編集
      </Button>
      <Button
        onMouseDown={keepFocus}
        onPress={onRemove}
        size="sm"
        variant="ghost"
      >
        解除
      </Button>
    </Toolbar>
  </BubbleMenu>
);

export const LinkPill = memo(LinkPillBase);

LinkPill.displayName = "LinkPill";
