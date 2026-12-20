import { fc, test } from "@fast-check/vitest";
import { describe, expect } from "vite-plus/test";

import { dateStamp, fullDate } from "./date";

// アプリが扱う日付の範囲（開催日と同じ 1900〜2100 年）の、実在する日付。
const anyIsoDate = fc
  .date({
    max: new Date("2100-12-31T00:00:00.000Z"),
    min: new Date("1900-01-01T00:00:00.000Z"),
    noInvalidDate: true,
  })
  .map((date) => date.toISOString().slice(0, 10));

describe("fullDate", () => {
  test("年月日と曜日を全角括弧で返す", () => {
    expect(fullDate("2026-11-15")).toBe("2026年11月15日（日）");
  });

  test("月日は先頭の0を落とす", () => {
    expect(fullDate("2026-01-05")).toBe("2026年1月5日（月）");
  });

  test("日付として読めなければ入力をそのまま返す", () => {
    expect(fullDate("not-a-date")).toBe("not-a-date");
  });

  test.prop([anyIsoDate])(
    "実在する日付なら、年月日をそのまま詰めた文字列を返す",
    (isoDate) => {
      // Arrange
      const [year, month, day] = isoDate.split("-").map(Number);

      // Act
      const formatted = fullDate(isoDate);

      // Assert
      expect(formatted.startsWith(`${year}年${month}月${day}日（`)).toBe(true);
      expect(formatted).toMatch(
        /^\d{4}年\d{1,2}月\d{1,2}日（[日月火水木金土]）$/u
      );
    }
  );
});

describe("dateStamp", () => {
  test("年・2桁の月日・曜日に分ける", () => {
    expect(dateStamp(Date.parse("2026-11-08T23:30:00+09:00"))).toStrictEqual({
      day: "08",
      month: "11",
      weekday: "日",
      year: "2026",
    });
  });

  test.prop([anyIsoDate])(
    "どの日付でも年月日は 0 詰めのまま分かれ、fullDate と食い違わない",
    (isoDate) => {
      // Arrange
      const [year, month, day] = isoDate.split("-");
      const ms = Date.parse(`${isoDate}T00:00:00+09:00`);

      // Act
      const stamp = dateStamp(ms);

      // Assert
      expect(stamp.year).toBe(year);
      expect(stamp.month).toBe(month);
      expect(stamp.day).toBe(day);
      expect(fullDate(isoDate)).toContain(`${Number(month)}月${Number(day)}日`);
    }
  );
});
