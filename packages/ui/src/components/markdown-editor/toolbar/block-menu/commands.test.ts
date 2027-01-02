import { describe, expect, test } from "vite-plus/test";

import type { BlockCommandChain, BlockCommandEditor } from "./commands";
import { runBlockMenuAction } from "./commands";

const createEditor = () => {
  const calls: string[] = [];

  const chain: BlockCommandChain = {
    run: () => {
      calls.push("run");

      return true;
    },
    setHeading: ({ level }) => {
      calls.push(`setHeading:${level}`);

      return chain;
    },
    setParagraph: () => {
      calls.push("setParagraph");

      return chain;
    },
  };

  const editor: BlockCommandEditor = { chain: () => chain };

  return { calls, editor };
};

const CASES: readonly { action: string; method: string }[] = [
  { action: "paragraph", method: "setParagraph" },
  { action: "h1", method: "setHeading:1" },
  { action: "h2", method: "setHeading:2" },
  { action: "h3", method: "setHeading:3" },
];

describe("runBlockMenuAction", () => {
  test("すべての見出し操作が対応するコマンドを実行する", () => {
    const actual = Object.fromEntries(
      CASES.map(({ action }) => {
        const { calls, editor } = createEditor();

        runBlockMenuAction(editor, action);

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

    runBlockMenuAction(editor, "unknown");

    expect(calls).toStrictEqual([]);
  });
});
