import type { BooleanToolbarKey, ToolbarState } from "../toolbar-state";
import type { MoreMenuId } from "./items";

const CHECKED_STATE_KEYS = new Map<MoreMenuId, BooleanToolbarKey>([
  ["blockquote", "blockquote"],
  ["codeBlock", "codeBlock"],
  ["inlineCode", "code"],
  ["italic", "italic"],
  ["orderedList", "orderedList"],
  ["strike", "strike"],
]);

export const moreItemChecked = (
  state: ToolbarState,
  id: MoreMenuId
): boolean => {
  const key = CHECKED_STATE_KEYS.get(id);

  return key === undefined ? false : state[key];
};
