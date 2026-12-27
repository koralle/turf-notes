import { describe, expect, test } from "vite-plus/test";

import { formatDate } from "./format-date";

describe("formatDate", () => {
  test("ISO 文字列は JST の日付にする", () => {
    expect(formatDate("2026-10-01T15:30:00.000Z")).toBe("2026/10/2");
  });

  test("Date も同じく JST の日付にする", () => {
    expect(formatDate(new Date("2026-10-01T14:59:59.000Z"))).toBe("2026/10/1");
  });

  test("読めない値は空文字にする", () => {
    expect(formatDate("not-a-date")).toBe("");
    expect(formatDate(new Date(Number.NaN))).toBe("");
  });
});
