import { fc, test } from "@fast-check/vitest";
import * as v from "valibot";
import { describe, expect } from "vite-plus/test";

import {
  raceKey,
  raceKeyOf,
  raceKeySchema,
  raceNumbers,
  raceOf,
  raceOfInput,
  raceSchema,
  venues,
} from ".";

const accepted = (input: unknown) => v.safeParse(raceSchema, input).success;

/** 競馬場の定義（要件 §4.3）。実装から取ると、消された競馬場も「定義済み」になる。 */
const KNOWN_VENUES = [
  "札幌",
  "函館",
  "福島",
  "新潟",
  "東京",
  "中山",
  "中京",
  "京都",
  "阪神",
  "小倉",
  "門別",
  "盛岡",
  "水沢",
  "浦和",
  "船橋",
  "大井",
  "川崎",
  "金沢",
  "笠松",
  "名古屋",
  "園田",
  "姫路",
  "高知",
  "佐賀",
] as const;

const tokyo11 = v.parse(raceKeySchema, {
  date: "2026-11-02",
  number: 11,
  venue: "東京",
});

const other = (overrides: Partial<v.InferInput<typeof raceKeySchema>>) =>
  v.parse(raceKeySchema, { ...tokyo11, ...overrides });

// raceKeySchema が通す3つ組。開催日は 1900〜2100 年の実在する日付。
const anyRaceKey = fc.record(
  {
    date: fc
      .date({
        max: new Date("2100-12-31T00:00:00.000Z"),
        min: new Date("1900-01-01T00:00:00.000Z"),
        noInvalidDate: true,
      })
      .map((date) => date.toISOString().slice(0, 10)),
    number: fc.integer({ max: 12, min: 1 }),
    venue: fc.constantFrom(...venues),
  },
  { noNullPrototype: true }
);

describe("raceSchema", () => {
  test("開催日・競馬場・レース番号の3つ組と任意のレース名を受け付ける", () => {
    expect(
      v.parse(raceSchema, { ...tokyo11, name: "  天皇賞（秋） " })
    ).toStrictEqual({
      ...tokyo11,
      name: "天皇賞（秋）",
    });
    expect(v.parse(raceSchema, tokyo11)).toStrictEqual(tokyo11);
  });

  test("レース名が空白のみの場合はエラーになる", () => {
    expect(accepted({ ...tokyo11, name: "   " })).toBe(false);
  });

  test.each([
    { number: 11, venue: "東京" },
    { date: "2026-11-02", number: 11 },
    { date: "2026-11-02", venue: "東京" },
    { ...tokyo11, date: null },
    { ...tokyo11, number: undefined },
  ])(
    "開催日・競馬場・レース番号のいずれかが欠けている場合はエラーになる: %o",
    (input) => {
      expect(accepted(input)).toBe(false);
    }
  );

  test.each([
    "2026-02-30",
    "2026-02-29",
    "2026-13-01",
    "2026-1-2",
    "2026-11-02T00:00:00Z",
    "1899-12-31",
    "2101-01-01",
    "",
  ])("不正または範囲外の開催日 %s はエラーになる", (date) => {
    expect(accepted({ ...tokyo11, date })).toBe(false);
  });

  test.each(["1900-01-01", "2024-02-29", "2026-11-02", "2100-12-31"])(
    "有効な開催日 %s は受け付ける",
    (date) => {
      expect(accepted({ ...tokyo11, date })).toBe(true);
    }
  );

  test("定義外の競馬場はエラーになる", () => {
    expect(accepted({ ...tokyo11, venue: "ドバイ" })).toBe(false);
  });

  test.each(KNOWN_VENUES)(
    "定義された競馬場 %s を開催地として受け付ける",
    (venue) => {
      expect(accepted({ ...tokyo11, venue })).toBe(true);
    }
  );

  // 一覧を SUT から取ると、削除された競馬場も受け付ける。定義はここで固定する。
  test("競馬場は24場すべてを定義している", () => {
    expect(venues).toStrictEqual(KNOWN_VENUES);
  });

  test.each([0, 13, 11.5])(
    "範囲外または整数でないレース番号 %s はエラーになる",
    (number) => {
      expect(accepted({ ...tokyo11, number })).toBe(false);
    }
  );
});

describe("readonlyValue", () => {
  test("パース結果のプロパティは型レベルで readonly になる", () => {
    const race = v.parse(raceSchema, { ...tokyo11, name: "天皇賞（秋）" });

    // @ts-expect-error readonly なので属性を書き換えられない
    race.venue = "京都";

    // readonly は型だけの制約なので、実行時には書き換わる
    expect(race.venue).toBe("京都");
  });
});

describe("raceKey", () => {
  test("開催日・競馬場・レース番号からキー文字列を生成する", () => {
    expect(raceKey(tokyo11)).toBe("2026-11-02/東京/11");
  });

  test("レース名の有無はキー文字列に影響しない", () => {
    const named = v.parse(raceSchema, { ...tokyo11, name: "天皇賞（秋）" });
    expect(raceKey(named)).toBe(raceKey(tokyo11));
  });
});

describe("raceKeyOf", () => {
  test("文字列の開催日・競馬場・レース番号からキーオブジェクトを生成する", () => {
    expect(
      raceKeyOf({ date: "2026-11-02", number: "11", venue: "東京" })
    ).toStrictEqual(tokyo11);
    expect(
      raceKeyOf({ date: "2026-11-02", number: "09", venue: "東京" })
    ).toStrictEqual(other({ number: 9 }));
  });

  test.each(["", "1e1", " 11", "011", "11.5", "99"])(
    "レース番号として不正な文字列 %s の場合は null を返す",
    (number) => {
      expect(
        raceKeyOf({ date: "2026-11-02", number, venue: "東京" })
      ).toBeNull();
    }
  );

  test.each([
    { date: "2026-02-30" },
    { venue: "ドバイ" },
    { date: "1899-12-31" },
  ])("不正な開催日や競馬場が含まれる場合は null を返す: %o", (overrides) => {
    expect(
      raceKeyOf({
        date: "2026-11-02",
        number: "11",
        venue: "東京",
        ...overrides,
      })
    ).toBeNull();
  });

  test.prop([anyRaceKey])(
    "有効な開催日・競馬場・レース番号は文字列から復元しても同じキーになる",
    (key) => {
      // Arrange
      const fields = {
        date: key.date,
        number: String(key.number),
        venue: key.venue,
      };

      // Act
      const parsed = raceKeyOf(fields);

      // Assert
      expect(parsed).toStrictEqual(key);
      expect(parsed === null ? null : raceKey(parsed)).toBe(
        `${key.date}/${key.venue}/${key.number}`
      );
    }
  );
});

describe("raceOf", () => {
  test("開催日・競馬場・レース番号が揃っていればレースを返す", () => {
    expect(
      raceOf({
        date: "2026-11-02",
        name: null,
        number: 11,
        venue: "東京",
      })
    ).toStrictEqual({ date: "2026-11-02", number: 11, venue: "東京" });
  });

  test("レース名が未指定でもレースを返す", () => {
    expect(
      raceOf({ date: "2026-11-02", number: 11, venue: "東京" })
    ).toStrictEqual({
      date: "2026-11-02",
      number: 11,
      venue: "東京",
    });
  });

  test("レース名の前後の空白を取り除いて返す", () => {
    expect(
      raceOf({
        date: "2026-11-02",
        name: "  天皇賞（秋） ",
        number: 11,
        venue: "東京",
      })
    ).toStrictEqual({
      date: "2026-11-02",
      name: "天皇賞（秋）",
      number: 11,
      venue: "東京",
    });
  });

  test.each([
    { number: null, venue: "東京" },
    { date: null, number: 11 },
    { date: null, venue: "東京" },
    { venue: null },
  ])(
    "開催日・競馬場・レース番号のいずれかが欠けている場合は null を返す: %o",
    (partial) => {
      expect(
        raceOf({ date: "2026-11-02", number: 11, venue: "東京", ...partial })
      ).toBeNull();
    }
  );

  test.prop([anyRaceKey])(
    "開催日・競馬場・レース番号が揃っていればレース名なしのレースを返す",
    (key) => {
      // Arrange
      const fields = { ...key, name: null };

      // Act
      const parsed = raceOf(fields);

      // Assert
      expect(parsed).toStrictEqual(key);
    }
  );
});

const input = (overrides: Partial<Parameters<typeof raceOfInput>[0]> = {}) => ({
  date: "2026-11-02",
  name: "",
  number: "11",
  venue: "東京",
  ...overrides,
});

describe("raceNumbers", () => {
  test("1〜12。レース番号として通る範囲と同じ", () => {
    expect(raceNumbers).toStrictEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
});

describe("raceOfInput", () => {
  test("3つ組がそろえばレースにする。レース名は trim して持つ", () => {
    expect(raceOfInput(input())).toStrictEqual({
      kind: "race",
      race: { date: "2026-11-02", number: 11, venue: "東京" },
    });
    expect(raceOfInput(input({ name: " 天皇賞（秋） " }))).toStrictEqual({
      kind: "race",
      race: {
        date: "2026-11-02",
        name: "天皇賞（秋）",
        number: 11,
        venue: "東京",
      },
    });
  });

  test("4項目とも空なら absent。レース名だけなら incomplete", () => {
    expect(
      raceOfInput({ date: "", name: "", number: "", venue: "" })
    ).toStrictEqual({
      kind: "absent",
    });
    expect(
      raceOfInput({ date: "", name: "天皇賞（秋）", number: "", venue: "" })
    ).toStrictEqual({
      kind: "incomplete",
    });
  });

  test.each([
    { date: "2026-11-02", number: "", venue: "" },
    { date: "", number: "11", venue: "東京" },
    { date: "2026-11-02", number: "11", venue: "" },
  ])("3つ組が欠けたら incomplete %o", (partial) => {
    expect(raceOfInput(input(partial))).toStrictEqual({ kind: "incomplete" });
  });

  test.each(["2026-02-30", "1899-12-31", "2101-01-01", "2026-1-2"])(
    "開催日 %s が実在しなければ invalid-date",
    (date) => {
      expect(raceOfInput(input({ date }))).toStrictEqual({
        kind: "invalid-date",
      });
    }
  );

  test("レース名が 64 文字を超えたら invalid-name", () => {
    expect(raceOfInput(input({ name: "あ".repeat(64) })).kind).toBe("race");
    expect(raceOfInput(input({ name: "あ".repeat(65) }))).toStrictEqual({
      kind: "invalid-name",
    });
  });
});
