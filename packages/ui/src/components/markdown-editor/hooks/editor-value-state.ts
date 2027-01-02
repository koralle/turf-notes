import type { ReadonlyDeep } from "type-fest";

export type ValueSyncState = ReadonlyDeep<{
  readonly emitted: ReadonlySet<string>;
  readonly lastValue: string;
  readonly pending: string | null;
}>;

export type ValueSyncAction =
  | Readonly<{ type: "none" }>
  | Readonly<{ type: "set-content"; value: string }>;

export interface ValueSyncTransition {
  readonly action: ValueSyncAction;
  readonly state: ValueSyncState;
}

const NO_ACTION: ValueSyncAction = { type: "none" };
const EMPTY_EMITTED: ReadonlySet<string> = new Set();

const addEmitted = (
  emitted: ReadonlySet<string>,
  value: string
): ReadonlySet<string> => {
  const next = new Set(emitted);

  next.add(value);

  if (next.size > 100) {
    const oldest = next.values().next().value;

    if (oldest !== undefined) {
      next.delete(oldest);
    }
  }

  return next;
};

const removeEmitted = (
  emitted: ReadonlySet<string>,
  value: string
): ReadonlySet<string> => {
  const next = new Set(emitted);

  next.delete(value);

  return next;
};

export const initialValueSyncState = (value: string): ValueSyncState => ({
  emitted: EMPTY_EMITTED,
  lastValue: value,
  pending: null,
});

export const recordEmittedValue = (
  state: ValueSyncState,
  value: string
): ValueSyncState => ({
  ...state,
  emitted: addEmitted(state.emitted, value),
});

/** 外部 value を反映するか判断し、次の状態と実行すべき操作を返す。 */
export const reconcileExternalValue = (
  state: ValueSyncState,
  nextValue: string,
  context: {
    readonly composing: boolean;
    readonly readMarkdown: () => string;
  }
): ValueSyncTransition => {
  if (state.lastValue === nextValue) {
    return { action: NO_ACTION, state };
  }

  const withNewValue = { ...state, lastValue: nextValue };

  if (state.emitted.has(nextValue)) {
    return {
      action: NO_ACTION,
      state: {
        ...withNewValue,
        emitted: removeEmitted(state.emitted, nextValue),
        pending: null,
      },
    };
  }

  const cleared = {
    ...withNewValue,
    emitted: EMPTY_EMITTED,
    pending: null,
  };

  if (context.composing) {
    return {
      action: NO_ACTION,
      state: { ...cleared, pending: nextValue },
    };
  }

  if (context.readMarkdown() === nextValue) {
    return { action: NO_ACTION, state: cleared };
  }

  return {
    action: { type: "set-content", value: nextValue },
    state: cleared,
  };
};

/** IME 確定後に保留した値を反映するか判断し、次の状態と操作を返す。 */
export const consumePendingValue = (
  state: ValueSyncState,
  context: {
    readonly composing: boolean;
    readonly isDestroyed: boolean;
    readonly readMarkdown: () => string;
  }
): ValueSyncTransition => {
  if (context.isDestroyed || context.composing) {
    return { action: NO_ACTION, state };
  }

  const { pending } = state;
  const nextState = { ...state, pending: null };

  if (pending === null || context.readMarkdown() === pending) {
    return { action: NO_ACTION, state: nextState };
  }

  return {
    action: { type: "set-content", value: pending },
    state: nextState,
  };
};
