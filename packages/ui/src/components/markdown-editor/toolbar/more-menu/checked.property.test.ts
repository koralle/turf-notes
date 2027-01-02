import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import { defaultToolbarState } from "../toolbar-state";
import { moreItemChecked } from "./checked";
import { MORE_MENU_ITEMS } from "./items";

const anyState = fc
  .record({
    blockquote: fc.boolean(),
    code: fc.boolean(),
    codeBlock: fc.boolean(),
    italic: fc.boolean(),
    orderedList: fc.boolean(),
    strike: fc.boolean(),
  })
  .map((values) => ({ ...defaultToolbarState, ...values }));

const EXPECTED_KEYS = new Map<
  string,
  "blockquote" | "code" | "codeBlock" | "italic" | "orderedList" | "strike"
>([
  ["blockquote", "blockquote"],
  ["codeBlock", "codeBlock"],
  ["inlineCode", "code"],
  ["italic", "italic"],
  ["orderedList", "orderedList"],
  ["strike", "strike"],
]);

describe("moreItemChecked", () => {
  test.prop([
    anyState,
    fc.constantFrom(...MORE_MENU_ITEMS.map((item) => item.id)),
  ])("各メニュー項目は対応するツールバー状態だけを見る", (state, id) => {
    const key = EXPECTED_KEYS.get(id);
    const expected = key === undefined ? false : state[key];

    expect(moreItemChecked(state, id)).toBe(expected);
  });
});
