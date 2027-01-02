import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import { linkTargetForSelection } from "./link-editor-target";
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
