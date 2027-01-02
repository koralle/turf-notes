import { fc, test } from "@fast-check/vitest";
import { afterEach, beforeEach, describe, expect } from "vite-plus/test";

import type { SelectionPosEditor, TableCellEditor } from "./selection";
import { cellOfSelection, resolveSelectionPos } from "./selection";

const anyTextblockNode = fc.constantFrom<Readonly<{
  isTextblock: boolean;
}> | null>(null, { isTextblock: true }, { isTextblock: false });

describe("resolveSelectionPos", () => {
  test.prop([
    fc.boolean(),
    anyTextblockNode,
    anyTextblockNode,
    fc.integer({ max: 100, min: -10 }),
  ])(
    "選択位置に最も近いテキストブロックの位置を返す",
    (inlineContent, nodeAfter, nodeBefore, pos) => {
      const editor: SelectionPosEditor = {
        state: {
          doc: {
            resolve: () => ({
              nodeAfter,
              nodeBefore,
              parent: { inlineContent },
            }),
          },
        },
      };

      const expected = (() => {
        if (inlineContent) {
          return pos;
        }

        if (nodeAfter?.isTextblock === true) {
          return pos + 1;
        }

        if (pos > 0 && nodeBefore?.isTextblock === true) {
          return pos - 1;
        }

        return pos;
      })();

      expect(resolveSelectionPos(editor, pos)).toBe(expected);
    }
  );

  test("位置 0 では直前のブロックへは戻らない", () => {
    const editor: SelectionPosEditor = {
      state: {
        doc: {
          resolve: () => ({
            nodeAfter: null,
            nodeBefore: { isTextblock: true },
            parent: { inlineContent: false },
          }),
        },
      },
    };

    expect(resolveSelectionPos(editor, 0)).toBe(0);
  });
});

class FakeElement {
  readonly kind = "element";
}

const originalHTMLElement = globalThis.HTMLElement;

beforeEach(() => {
  Object.defineProperty(globalThis, "HTMLElement", {
    configurable: true,
    value: FakeElement,
    writable: true,
  });
});

afterEach(() => {
  Object.defineProperty(globalThis, "HTMLElement", {
    configurable: true,
    value: originalHTMLElement,
    writable: true,
  });
});

const createCellEditor = ({
  depth,
  nodeAt,
  nodeDom,
}: {
  depth: number;
  nodeAt: (depth: number) => string;
  nodeDom: (pos: number) => object | null;
}) => {
  const calls: string[] = [];

  const editor: TableCellEditor = {
    state: {
      selection: {
        $from: {
          before: (targetDepth) => {
            calls.push(`before:${targetDepth}`);

            return targetDepth;
          },
          depth,
          node: (targetDepth) => ({ type: { name: nodeAt(targetDepth) } }),
        },
      },
    },
    view: {
      nodeDOM: nodeDom,
    },
  };

  return { calls, editor };
};

describe("cellOfSelection", () => {
  test("選択位置から最も近い表セルの DOM を返す", () => {
    const cell = new FakeElement();

    const { calls, editor } = createCellEditor({
      depth: 3,
      nodeAt: (depth) => (depth === 3 ? "tableHeader" : "paragraph"),
      nodeDom: (pos) => (pos === 3 ? cell : null),
    });

    expect(cellOfSelection(editor)).toBe(cell);
    expect(calls).toStrictEqual(["before:3"]);
  });

  test("表セルでないノードを飛ばして親の表セルを探す", () => {
    const cell = new FakeElement();

    const { calls, editor } = createCellEditor({
      depth: 2,
      nodeAt: (depth) => (depth === 2 ? "paragraph" : "tableCell"),
      nodeDom: (pos) => (pos === 1 ? cell : null),
    });

    expect(cellOfSelection(editor)).toBe(cell);
    expect(calls).toStrictEqual(["before:1"]);
  });

  test("表セルが見つからない、または DOM でないときは null", () => {
    const cell = new FakeElement();

    const noCell = createCellEditor({
      depth: 0,
      nodeAt: () => "tableCell",
      nodeDom: () => cell,
    });

    const notElement = createCellEditor({
      depth: 1,
      nodeAt: () => "tableCell",
      nodeDom: () => ({}),
    });

    expect(cellOfSelection(noCell.editor)).toBeNull();
    expect(cellOfSelection(notElement.editor)).toBeNull();
  });
});
