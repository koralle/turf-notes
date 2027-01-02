import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import type { SelectionRestoreEditor } from "./restore-selection";
import { restoreSelection } from "./restore-selection";

const createEditor = () => {
  const calls: object[] = [];

  const editor: SelectionRestoreEditor = {
    commands: {
      focus: (position, options) => {
        calls.push({ kind: "focus", options, position });
      },
      setTextSelection: (selection) => {
        calls.push({ kind: "select", selection });
      },
    },
  };

  return { calls, editor };
};

describe("restoreSelection", () => {
  test.prop([
    fc.integer({ max: 1000, min: 0 }),
    fc.integer({ max: 1000, min: 0 }),
  ])("範囲選択を設定してから本文へフォーカスを戻す", (from, to) => {
    const { calls, editor } = createEditor();

    restoreSelection(editor, { from, to });

    expect(calls).toStrictEqual([
      { kind: "select", selection: { from, to } },
      {
        kind: "focus",
        options: { scrollIntoView: false },
        position: undefined,
      },
    ]);
  });
});
