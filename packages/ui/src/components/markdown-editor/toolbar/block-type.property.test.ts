import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import type { BlockType, BlockTypeSelection } from "./block-type";
import {
  BLOCK_MENU_IDS,
  blockLabel,
  blockMenuId,
  blockTypeFrom,
  blockTypeOfSelection,
} from "./block-type";

const allBlockTypes = fc.constantFrom<BlockType>(
  "paragraph",
  "h1",
  "h2",
  "h3",
  "heading"
);

const expectedBlockType = (
  name: string,
  level: number | undefined
): BlockType => {
  if (name !== "heading") {
    return "paragraph";
  }

  if (level === 1) {
    return "h1";
  }

  if (level === 2) {
    return "h2";
  }

  if (level === 3) {
    return "h3";
  }

  return "heading";
};

describe("ブロック種別", () => {
  test.prop([allBlockTypes])(
    "ラベルは空でなく、メニュー id は見出し以外で一致する",
    (type) => {
      expect(blockLabel(type).length).toBeGreaterThan(0);
      expect(blockMenuId(type)).toBe(type === "heading" ? null : type);
    }
  );

  test.prop([fc.constantFrom(...BLOCK_MENU_IDS)])(
    "メニュー対象の id は必ずメニュー id として扱える",
    (id) => {
      expect(blockMenuId(id)).toBe(id);
    }
  );

  test.prop([
    fc.constantFrom("heading", "paragraph", "blockquote"),
    fc.integer({ max: 6, min: -1 }),
  ])("見出しレベルを対応する BlockType に写す", (name, level) => {
    expect(blockTypeFrom(name, level)).toBe(expectedBlockType(name, level));
  });
});

const anyTextblock = fc.record({
  attrs: fc.record({
    level: fc.option(fc.integer({ max: 5, min: -1 }), { nil: undefined }),
  }),
  isTextblock: fc.boolean(),
  type: fc.record({
    name: fc.constantFrom("heading", "paragraph", "blockquote"),
  }),
});

const anySelection = fc.record({
  $from: fc.record({
    nodeAfter: fc.option(anyTextblock, { nil: null }),
    nodeBefore: fc.option(anyTextblock, { nil: null }),
    parent: anyTextblock,
  }),
  $to: fc.record({ parent: anyTextblock }),
});

const expectedBlockTypeOfSelection = (
  selection: BlockTypeSelection
): BlockType => {
  if (selection.$from.parent.isTextblock) {
    return expectedBlockType(
      selection.$from.parent.type.name,
      selection.$from.parent.attrs.level
    );
  }

  const candidate = selection.$from.nodeAfter ?? selection.$from.nodeBefore;

  if (candidate?.isTextblock === true) {
    return expectedBlockType(candidate.type.name, candidate.attrs.level);
  }

  if (selection.$to.parent.isTextblock) {
    return expectedBlockType(
      selection.$to.parent.type.name,
      selection.$to.parent.attrs.level
    );
  }

  return "paragraph";
};

describe("blockTypeOfSelection", () => {
  test.prop([anySelection])(
    "選択位置に応じたブロック種別を返す",
    (selection) => {
      expect(blockTypeOfSelection(selection)).toBe(
        expectedBlockTypeOfSelection(selection)
      );
    }
  );

  test("$from からたどれないときは $to の親のブロック種別を見る", () => {
    const selection: BlockTypeSelection = {
      $from: {
        nodeAfter: null,
        nodeBefore: null,
        parent: {
          attrs: {},
          isTextblock: false,
          type: { name: "tableCell" },
        },
      },
      $to: {
        parent: {
          attrs: { level: 2 },
          isTextblock: true,
          type: { name: "heading" },
        },
      },
    };

    expect(blockTypeOfSelection(selection)).toBe("h2");
  });
});
