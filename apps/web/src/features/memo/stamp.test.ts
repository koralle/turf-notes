import { describe, expect, test } from "vite-plus/test";

import { stampLabel, updatedStampLabel } from "./stamp";

describe("stampLabel", () => {
  test("JST で秒を出さず、時はゼロ埋めしない", () => {
    expect(stampLabel(Date.parse("2026-11-02T09:04:00+09:00"))).toBe(
      "2026/11/2 9:04"
    );
  });
});

describe("updatedStampLabel", () => {
  const createdAt = Date.parse("2026-11-02T18:24:10+09:00");

  test("未編集なら null", () => {
    expect(updatedStampLabel(createdAt, createdAt)).toBeNull();
  });

  test("同じ分の更新なら null", () => {
    expect(
      updatedStampLabel(createdAt, Date.parse("2026-11-02T18:24:50+09:00"))
    ).toBeNull();
  });

  test("別の分なら更新日時を返す", () => {
    expect(
      updatedStampLabel(createdAt, Date.parse("2026-11-02T18:25:00+09:00"))
    ).toBe("2026/11/2 18:25");
  });

  test("別の日なら日付付きで返す", () => {
    expect(
      updatedStampLabel(createdAt, Date.parse("2026-11-03T09:10:00+09:00"))
    ).toBe("2026/11/3 9:10");
  });
});
