import type { Editor } from "@tiptap/react";
import type { BubbleMenuProps } from "@tiptap/react/menus";
import { BubbleMenu } from "@tiptap/react/menus";
import type { RefObject } from "react";
import { memo } from "react";
import { Toolbar } from "react-aria-components";

import { Button } from "../../../button";
import { LINK_BUBBLE_OPTIONS, LINK_MENU_KEY } from "../hooks/use-link-pill";
import { linkPill, linkPillToolbar } from "./styles";

const keepFocus = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

const LinkPillBase = ({
  editor,
  getReferencedVirtualElement,
  onEdit,
  onOpen,
  onRemove,
  pillElementRef,
  shouldShow,
}: {
  editor: Editor;
  getReferencedVirtualElement: NonNullable<
    BubbleMenuProps["getReferencedVirtualElement"]
  >;
  onEdit: () => void;
  onOpen: () => void;
  onRemove: () => void;
  pillElementRef: RefObject<HTMLDivElement | null>;
  shouldShow: NonNullable<BubbleMenuProps["shouldShow"]>;
}) => (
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
