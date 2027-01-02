import { describe, expect, test } from "vite-plus/test";

import type { MoreMenuCommandChain, MoreMenuCommandEditor } from "./commands";
import { runMoreMenuAction } from "./commands";

const createEditor = () => {
  const calls: string[] = [];

  const chain: MoreMenuCommandChain = {
    insertTable: ({ cols, rows, withHeaderRow }) => {
      calls.push(`insertTable:${cols}x${rows}x${String(withHeaderRow)}`);

      return chain;
    },
    run: () => {
      calls.push("run");

      return true;
    },
    setHorizontalRule: () => {
      calls.push("setHorizontalRule");

      return chain;
    },
    toggleBlockquote: () => {
      calls.push("toggleBlockquote");

      return chain;
    },
    toggleCode: () => {
      calls.push("toggleCode");

      return chain;
    },
    toggleCodeBlock: () => {
      calls.push("toggleCodeBlock");

      return chain;
    },
    toggleItalic: () => {
      calls.push("toggleItalic");

      return chain;
    },
    toggleOrderedList: () => {
      calls.push("toggleOrderedList");

      return chain;
    },
    toggleStrike: () => {
      calls.push("toggleStrike");

      return chain;
    },
  };

  const editor: MoreMenuCommandEditor = { chain: () => chain };

  return { calls, editor };
};

const CASES: readonly { action: string; method: string }[] = [
  { action: "italic", method: "toggleItalic" },
  { action: "orderedList", method: "toggleOrderedList" },
  { action: "blockquote", method: "toggleBlockquote" },
  { action: "inlineCode", method: "toggleCode" },
  { action: "strike", method: "toggleStrike" },
  { action: "codeBlock", method: "toggleCodeBlock" },
  { action: "hr", method: "setHorizontalRule" },
  { action: "table", method: "insertTable:3x4xtrue" },
];

describe("runMoreMenuAction", () => {
  test("すべての書式操作が対応するコマンドを実行する", () => {
    const actual = Object.fromEntries(
      CASES.map(({ action }) => {
        const { calls, editor } = createEditor();

        runMoreMenuAction(editor, action);

        return [action, calls];
      })
    );

    const expected = Object.fromEntries(
      CASES.map(({ action, method }) => [action, [method, "run"]])
    );

    expect(actual).toStrictEqual(expected);
  });

  test("未知のキーでは何も実行しない", () => {
    const { calls, editor } = createEditor();

    runMoreMenuAction(editor, "unknown");

    expect(calls).toStrictEqual([]);
  });
});
