import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import { isEditorAlive, isEditorEditable } from "./editor-state";

const anyEditor = fc.record({
  composing: fc.boolean(),
  isDestroyed: fc.boolean(),
  isEditable: fc.boolean(),
});

describe("editor の状態判定", () => {
  test.prop([anyEditor])(
    "alive は破棄されていないことだけを見る",
    ({ composing, isDestroyed, isEditable }) => {
      const editor = { isDestroyed, isEditable, view: { composing } };

      expect(isEditorAlive(editor)).toBe(!isDestroyed);
    }
  );

  test.prop([anyEditor])(
    "editable は alive かつ編集可能かつ変換中でないこと",
    ({ composing, isDestroyed, isEditable }) => {
      const editor = { isDestroyed, isEditable, view: { composing } };
      const expected = !isDestroyed && isEditable && !composing;

      expect(isEditorEditable(editor)).toBe(expected);
    }
  );

  test("null は alive でも editable でもない", () => {
    expect(isEditorAlive(null)).toBe(false);
    expect(isEditorEditable(null)).toBe(false);
  });
});
