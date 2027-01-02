import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import type { ValueSyncState } from "./editor-value-state";
import {
  consumePendingValue,
  initialValueSyncState,
  reconcileExternalValue,
  recordEmittedValue,
} from "./editor-value-state";

const replayEmitted = (values: readonly string[]): ValueSyncState => {
  let state = initialValueSyncState("");

  for (const value of values) {
    state = recordEmittedValue(state, value);
  }

  return state;
};

const anyState = fc
  .record({
    lastValue: fc.string(),
    pending: fc.option(fc.string(), { nil: null }),
    values: fc.array(fc.string(), { maxLength: 120 }),
  })
  .map(({ lastValue, pending, values }) => ({
    ...replayEmitted(values),
    lastValue,
    pending,
  }));

const distinctValues = fc
  .tuple(fc.string(), fc.string())
  .map(([a, b]) => [a, a === b ? `${b} ` : b] as const);

describe("recordEmittedValue", () => {
  test.prop([fc.array(fc.string(), { maxLength: 180 }), fc.string()])(
    "直近100件だけを保持し、元の状態を変更しない",
    (values, next) => {
      const before = replayEmitted(values);

      const snapshot = [...before.emitted];
      const after = recordEmittedValue(before, next);

      const expectedSize = Math.min(new Set([...values, next]).size, 100);

      expect(after.emitted.size).toBe(expectedSize);
      expect(after.emitted.has(next)).toBe(true);
      expect([...before.emitted]).toStrictEqual(snapshot);
    }
  );
});

describe("reconcileExternalValue", () => {
  test.prop([anyState])("同じ値なら状態も操作も変えない", (state) => {
    let reads = 0;

    const transition = reconcileExternalValue(state, state.lastValue, {
      composing: true,
      readMarkdown: () => {
        reads += 1;

        return state.lastValue;
      },
    });

    expect(transition.state).toBe(state);
    expect(transition.action.type).toBe("none");
    expect(reads).toBe(0);
  });

  test.prop([
    fc.string(),
    fc.array(fc.string(), { maxLength: 30 }),
    fc.boolean(),
    fc.string(),
  ])(
    "自分の編集の反響は無視して記録から消す",
    (echo, others, composing, current) => {
      const state = recordEmittedValue(
        {
          ...replayEmitted(others),
          lastValue: `before:${echo}`,
        },
        echo
      );

      let reads = 0;

      const transition = reconcileExternalValue(state, echo, {
        composing,
        readMarkdown: () => {
          reads += 1;

          return current;
        },
      });

      expect(transition.action.type).toBe("none");
      expect(transition.state.emitted.has(echo)).toBe(false);
      expect(transition.state.pending).toBeNull();
      expect(transition.state.lastValue).toBe(echo);
      expect(reads).toBe(0);
    }
  );

  test.prop([distinctValues])(
    "変換中は反映を保留して次の状態に積む",
    ([lastValue, nextValue]) => {
      const state = initialValueSyncState(lastValue);

      const transition = reconcileExternalValue(state, nextValue, {
        composing: true,
        readMarkdown: () => {
          throw new Error("変換中は本文を読みに行かない");
        },
      });

      expect(transition.action.type).toBe("none");
      expect(transition.state.lastValue).toBe(nextValue);
      expect(transition.state.pending).toBe(nextValue);
      expect(transition.state.emitted.size).toBe(0);
    }
  );

  test.prop([distinctValues])(
    "本文が同じなら setContent せず記録を捨てる",
    ([lastValue, nextValue]) => {
      const state = {
        ...recordEmittedValue(initialValueSyncState(lastValue), "old"),
        pending: "pending",
      };

      const transition = reconcileExternalValue(state, nextValue, {
        composing: false,
        readMarkdown: () => nextValue,
      });

      expect(transition.action.type).toBe("none");
      expect(transition.state.pending).toBeNull();
      expect(transition.state.emitted.size).toBe(0);
      expect(transition.state.lastValue).toBe(nextValue);
    }
  );

  test.prop([distinctValues, fc.string()])(
    "外部の値が本文と違えば set-content を指示する",
    ([lastValue, nextValue], current) => {
      const different = current === nextValue ? `${current}x` : current;

      const state = {
        ...recordEmittedValue(initialValueSyncState(lastValue), "old"),
        pending: "pending",
      };

      const transition = reconcileExternalValue(state, nextValue, {
        composing: false,
        readMarkdown: () => different,
      });

      expect(transition.action).toStrictEqual({
        type: "set-content",
        value: nextValue,
      });
      expect(transition.state.pending).toBeNull();
      expect(transition.state.emitted.size).toBe(0);
      expect(transition.state.lastValue).toBe(nextValue);
    }
  );
});

describe("consumePendingValue", () => {
  test.prop([anyState, fc.boolean()])(
    "破棄済みなら保留を残して何もしない",
    (state, composing) => {
      const transition = consumePendingValue(state, {
        composing,
        isDestroyed: true,
        readMarkdown: () => {
          throw new Error("反映しないときは本文を読みに行かない");
        },
      });

      expect(transition.action.type).toBe("none");
      expect(transition.state).toBe(state);
    }
  );

  test.prop([anyState, fc.boolean()])(
    "変換中なら保留を残して何もしない",
    (state, isDestroyed) => {
      const transition = consumePendingValue(state, {
        composing: true,
        isDestroyed,
        readMarkdown: () => {
          throw new Error("反映しないときは本文を読みに行かない");
        },
      });

      expect(transition.action.type).toBe("none");
      expect(transition.state).toBe(state);
    }
  );

  test.prop([fc.option(fc.string(), { nil: null }), fc.string()])(
    "変換後の保留値が本文と違えば set-content を指示し、保留を消す",
    (pending, markdown) => {
      const state: ValueSyncState = {
        emitted: new Set(["x"]),
        lastValue: "last",
        pending,
      };

      const transition = consumePendingValue(state, {
        composing: false,
        isDestroyed: false,
        readMarkdown: () => markdown,
      });

      expect(transition.state.pending).toBeNull();
      expect(transition.state.emitted).toStrictEqual(state.emitted);

      const expected =
        pending === null || pending === markdown
          ? { type: "none" }
          : { type: "set-content", value: pending };

      expect(transition.action).toStrictEqual(expected);
    }
  );

  test("101件目を積むと最古の記録を落として100件に保つ", () => {
    const values = Array.from({ length: 101 }, (_, index) => `v${index}`);
    const state = replayEmitted(values);

    expect(state.emitted.size).toBe(100);
    expect(state.emitted.has("v0")).toBe(false);
    expect(state.emitted.has("v100")).toBe(true);
  });

  test.prop([fc.string()])(
    "保留値と本文が同じなら setContent を指示しない",
    (value) => {
      const state: ValueSyncState = {
        emitted: new Set(),
        lastValue: "last",
        pending: value,
      };

      const transition = consumePendingValue(state, {
        composing: false,
        isDestroyed: false,
        readMarkdown: () => value,
      });

      expect(transition.action.type).toBe("none");
      expect(transition.state.pending).toBeNull();
    }
  );
});
