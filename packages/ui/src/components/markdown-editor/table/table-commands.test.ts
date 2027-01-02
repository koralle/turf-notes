import { describe, expect, test } from "vite-plus/test";

import type { TableContextAction } from "./table-actions";
import type { TableCommandChain, TableCommandEditor } from "./table-commands";
import { runTableContextAction } from "./table-commands";

const createEditor = () => {
  const calls: string[] = [];

  const record = (name: string) => () => {
    calls.push(name);

    return chain;
  };

  const chain: TableCommandChain = {
    addColumnAfter: record("addColumnAfter"),
    addColumnBefore: record("addColumnBefore"),
    addRowAfter: record("addRowAfter"),
    addRowBefore: record("addRowBefore"),
    deleteColumn: record("deleteColumn"),
    deleteRow: record("deleteRow"),
    deleteTable: record("deleteTable"),
    run: () => {
      calls.push("run");

      return true;
    },
    toggleHeaderRow: record("toggleHeaderRow"),
  };

  const editor: TableCommandEditor = { chain: () => chain };

  return { calls, editor };
};

const CASES: readonly { action: TableContextAction; method: string }[] = [
  { action: "add-row-before", method: "addRowBefore" },
  { action: "add-row-after", method: "addRowAfter" },
  { action: "delete-row", method: "deleteRow" },
  { action: "add-column-before", method: "addColumnBefore" },
  { action: "add-column-after", method: "addColumnAfter" },
  { action: "delete-column", method: "deleteColumn" },
  { action: "header", method: "toggleHeaderRow" },
  { action: "delete-table", method: "deleteTable" },
];

describe("runTableContextAction", () => {
  test("すべての表操作が対応するコマンドを実行する", () => {
    const actual = Object.fromEntries(
      CASES.map(({ action, method }) => {
        const { calls, editor } = createEditor();

        runTableContextAction(editor, action);

        return [action, { calls, method }];
      })
    );

    const expected = Object.fromEntries(
      CASES.map(({ action, method }) => [
        action,
        { calls: [method, "run"], method },
      ])
    );

    expect(actual).toStrictEqual(expected);
  });

  test("未知のキーでは何も実行しない", () => {
    const { calls, editor } = createEditor();

    runTableContextAction(editor, "unknown");

    expect(calls).toStrictEqual([]);
  });
});
