import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import {
  commandDisabled,
  isToolbarLocked,
  runEditorCommand,
} from "./toolbar-guards";

const anyGuard = fc.record({
  disabled: fc.boolean(),
  isComposing: fc.boolean(),
  isEditable: fc.boolean(),
  viewComposing: fc.boolean(),
});

describe("ツールバーのガード", () => {
  test.prop([anyGuard])(
    "disabled・変換中・編集不可のどれかでロックされる",
    (input) => {
      const editor = {
        isEditable: input.isEditable,
        view: { composing: input.viewComposing },
      };

      const expected =
        input.disabled ||
        input.isComposing ||
        input.viewComposing ||
        !input.isEditable;

      expect(isToolbarLocked(editor, input.disabled, input.isComposing)).toBe(
        expected
      );
    }
  );

  test.prop([anyGuard])(
    "ロック中はコマンドを実行せず、解除時だけ実行する",
    (input) => {
      const editor = {
        isEditable: input.isEditable,
        view: { composing: input.viewComposing },
      };

      const locked =
        input.disabled ||
        input.isComposing ||
        input.viewComposing ||
        !input.isEditable;

      let calls = 0;

      runEditorCommand(editor, input.disabled, input.isComposing, () => {
        calls += 1;
      });

      expect(calls).toBe(locked ? 0 : 1);
    }
  );

  test.prop([fc.boolean(), fc.boolean()])(
    "ロック中またはコマンドが実行できないときは無効",
    (locked, canRun) => {
      expect(commandDisabled(locked, canRun)).toBe(locked || !canRun);
    }
  );
});
