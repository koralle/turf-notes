import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import {
  linkEditorStateForBarTarget,
  linkEditorStateForSelectionTarget,
  linkTargetForSelection,
} from "./link-editor-target";
import type { LinkInfo } from "./types";

const anySelection = fc.record({
  empty: fc.boolean(),
  from: fc.integer({ max: 1000, min: 0 }),
  to: fc.integer({ max: 1000, min: 0 }),
});

const anyLinkInfo: fc.Arbitrary<LinkInfo | null> = fc.option(
  fc.record({
    from: fc.integer({ max: 1000, min: 0 }),
    href: fc.string(),
    to: fc.integer({ max: 1000, min: 0 }),
  }),
  { nil: null }
);

const coversSelection = (
  selection: { empty: boolean; from: number; to: number },
  info: LinkInfo | null
): info is LinkInfo =>
  info !== null &&
  (selection.empty || (info.from <= selection.from && info.to >= selection.to));

describe("linkTargetForSelection", () => {
  test.prop([anySelection, anyLinkInfo])(
    "選択範囲を覆うリンクがあれば既存リンクとして扱い、そうでなければ選択範囲を対象にする",
    (selection, info) => {
      const expected = coversSelection(selection, info)
        ? {
            existing: true,
            href: info.href,
            range: { from: info.from, to: info.to },
          }
        : {
            existing: false,
            href: "",
            range: { from: selection.from, to: selection.to },
          };

      expect(linkTargetForSelection(selection, info)).toStrictEqual(expected);
    }
  );
});

describe("linkEditorStateForBarTarget", () => {
  test.prop([
    anySelection,
    fc.record({ id: fc.string() }),
    fc.record({
      from: fc.integer({ max: 1000, min: 0 }),
      href: fc.string(),
      to: fc.integer({ max: 1000, min: 0 }),
    }),
  ])("小バーのリンク範囲と現在の選択を保持する", (selection, doc, bar) => {
    expect(linkEditorStateForBarTarget(selection, doc, bar)).toStrictEqual({
      existing: true,
      href: bar.href,
      range: { from: bar.from, to: bar.to },
      savedDoc: doc,
      selection: { from: selection.from, to: selection.to },
    });
  });
});

describe("linkEditorStateForSelectionTarget", () => {
  test.prop([anySelection, anyLinkInfo, fc.record({ id: fc.string() })])(
    "リンク情報と選択から Popover の初期状態を作る",
    (selection, info, doc) => {
      expect(
        linkEditorStateForSelectionTarget(selection, info, doc)
      ).toStrictEqual({
        ...linkTargetForSelection(selection, info),
        savedDoc: doc,
        selection: { from: selection.from, to: selection.to },
      });
    }
  );

  test.prop([
    fc.integer({ max: 500, min: 0 }),
    fc.integer({ max: 500, min: 1 }),
  ])(
    "リンクの両端と同じ位置を含む選択は既存リンクとして扱う",
    (from, length) => {
      const to = from + length;
      const selection = { empty: false, from, to };
      const info = { from, href: "https://example.com", to };

      expect(linkTargetForSelection(selection, info).existing).toBe(true);
    }
  );
});
