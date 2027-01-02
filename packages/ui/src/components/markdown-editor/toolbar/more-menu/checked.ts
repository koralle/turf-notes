import type { ToolbarState } from "../toolbar-state";

type BooleanToolbarKey = {
  [Key in keyof ToolbarState]-?: ToolbarState[Key] extends boolean
    ? Key
    : never;
}[keyof ToolbarState];

const CHECKED_STATE_KEYS = new Map<string, BooleanToolbarKey>([
  ["blockquote", "blockquote"],
  ["codeBlock", "codeBlock"],
  ["inlineCode", "code"],
  ["italic", "italic"],
  ["orderedList", "orderedList"],
  ["strike", "strike"],
]);

export const moreItemChecked = (state: ToolbarState, id: string): boolean => {
  const key = CHECKED_STATE_KEYS.get(id);

  return key === undefined ? false : state[key];
};
