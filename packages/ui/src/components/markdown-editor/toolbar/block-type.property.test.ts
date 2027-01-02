import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import type { BlockType } from "./block-type";
import {
  BLOCK_MENU_IDS,
  blockLabel,
  blockMenuId,
  blockTypeFrom,
} from "./block-type";

const allBlockTypes = fc.constantFrom<BlockType>(
  "paragraph",
  "h1",
  "h2",
  "h3",
  "heading"
);

const expectedBlockType = (name: string, level: number): BlockType => {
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
