import { describe, expect, test } from "vite-plus/test";

import { excerptAfterHeading } from "./excerpt";

describe("excerptAfterHeading", () => {
  test("見出しと同じ書き出しは落とす", () => {
    expect(
      excerptAfterHeading(
        "気合が入りすぎていて、耳を終始後ろに向けていた。",
        "気合が入りすぎていて、耳を終始後ろに向けていた。 前半で位置を取れないと苦しい。"
      )
    ).toBe("前半で位置を取れないと苦しい。");
  });

  test("見出しと抜粋が同じなら空になり、行からは消える", () => {
    expect(excerptAfterHeading("ソダシ", "ソダシ")).toBe("");
  });

  test("見出しが語の途中で切れているだけなら落とさない", () => {
    expect(excerptAfterHeading("ソダシ", "ソダシは強い")).toBe("ソダシは強い");
  });

  test("書き出しが違えばそのまま返す", () => {
    expect(excerptAfterHeading("別の見出し", "本文の書き出し")).toBe(
      "本文の書き出し"
    );
  });
});
