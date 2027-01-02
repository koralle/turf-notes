import type { BubbleMenuProps } from "@tiptap/react/menus";

export const LINK_MENU_KEY = "markdownEditorLinkMenu";

export const LINK_BUBBLE_OPTIONS = {
  flip: {},
  offset: 8,
  placement: "top",
  strategy: "fixed",
} as const satisfies NonNullable<BubbleMenuProps["options"]>;
