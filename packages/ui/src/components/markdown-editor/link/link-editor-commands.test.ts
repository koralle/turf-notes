import { describe, expect, test } from "vite-plus/test";

import type {
  LinkCommandChain,
  LinkCommandEditor,
  LinkMutationEditor,
} from "./link-editor-commands";
import {
  applyLinkToSelection,
  removeLinkFromSelection,
} from "./link-editor-commands";
import { normalizeLinkUrl } from "./normalize-link-url";
import type { LinkEditorState } from "./types";

const URL = (() => {
  const normalized = normalizeLinkUrl("https://example.com");

  if (normalized === null) {
    throw new Error("テスト用 URL を正規化できない");
  }

  return normalized;
})();

const stateOf = (
  range: { from: number; to: number },
  selection: { from: number; to: number }
): LinkEditorState => ({
  existing: true,
  href: URL,
  range,
  savedDoc: null,
  selection,
});

const createCommandEditor = () => {
  const calls: string[] = [];

  const chain: LinkCommandChain = {
    focus: (position, options) => {
      calls.push(
        `focus:${String(position)}:${String(options?.scrollIntoView)}`
      );

      return chain;
    },
    insertContent: (content) => {
      calls.push(`insert:${content.text}:${content.marks[0]?.attrs.href}`);

      return chain;
    },
    run: () => {
      calls.push("run");

      return true;
    },
    setLink: (attrs) => {
      calls.push(`setLink:${attrs.href}`);

      return chain;
    },
    setTextSelection: (range) => {
      calls.push(`select:${range.from}-${range.to}`);

      return chain;
    },
  };

  const editor: LinkCommandEditor = { chain: () => chain };

  return { calls, editor };
};

describe("applyLinkToSelection", () => {
  test("選択が空なら URL をリンク文字として挿入する", () => {
    const { calls, editor } = createCommandEditor();

    applyLinkToSelection(
      editor,
      stateOf({ from: 3, to: 3 }, { from: 1, to: 1 }),
      URL
    );

    expect(calls).toStrictEqual([
      "select:3-3",
      `insert:${URL}:${URL}`,
      "focus:undefined:false",
      "run",
    ]);
  });

  test("範囲選択なら対象範囲にリンクを貼り、元の選択へ戻す", () => {
    const { calls, editor } = createCommandEditor();

    applyLinkToSelection(
      editor,
      stateOf({ from: 2, to: 5 }, { from: 1, to: 1 }),
      URL
    );

    expect(calls).toStrictEqual([
      "select:2-5",
      `setLink:${URL}`,
      "select:1-1",
      "focus:undefined:false",
      "run",
    ]);
  });
});

const createMutationEditor = (withLinkMark: boolean) => {
  const calls: string[] = [];
  const linkMark = { name: "link" };
  const transaction = { id: "transaction" };

  const editor: LinkMutationEditor<typeof transaction, typeof linkMark> = {
    commands: {
      focus: (position, options) => {
        calls.push(
          `focus:${String(position)}:${String(options.scrollIntoView)}`
        );
      },
      setTextSelection: (selection) => {
        calls.push(`select:${selection.from}-${selection.to}`);
      },
    },
    schema: { marks: withLinkMark ? { link: linkMark } : {} },
    state: {
      tr: {
        removeMark: (from, to, mark) => {
          calls.push(
            `remove:${from}-${to}:${mark === linkMark ? "link" : "other"}`
          );

          return transaction;
        },
      },
    },
    view: {
      dispatch: (value) => {
        calls.push(
          `dispatch:${value === transaction ? "transaction" : "other"}`
        );
      },
    },
  };

  return { calls, editor };
};

describe("removeLinkFromSelection", () => {
  test("link マークを外して元の選択とフォーカスへ戻す", () => {
    const { calls, editor } = createMutationEditor(true);

    const removed = removeLinkFromSelection(
      editor,
      stateOf({ from: 2, to: 5 }, { from: 1, to: 3 })
    );

    expect(removed).toBe(true);
    expect(calls).toStrictEqual([
      "select:2-5",
      "remove:2-5:link",
      "dispatch:transaction",
      "select:1-3",
      "focus:undefined:false",
    ]);
  });

  test("link マークが無い schema では何も変更しない", () => {
    const { calls, editor } = createMutationEditor(false);

    const removed = removeLinkFromSelection(
      editor,
      stateOf({ from: 2, to: 5 }, { from: 1, to: 3 })
    );

    expect(removed).toBe(false);
    expect(calls).toStrictEqual([]);
  });
});
