import { parseDate } from "@internationalized/date";
import * as v from "valibot";

import { readonlyValue } from "../readonly";

export const venues = [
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

/**
 * 形式・実在・年を見る。CalendarDate のコンストラクタは 2026-02-30 を黙って 02-28 に丸めるので parseDate を使う。
 * 年の範囲は 9026 のようなタイポを弾くためだけのもので、境界自体に意味は無い。
 */
const isRaceDate = (s: string) => {
  try {
    parseDate(s);
  } catch {
    return false;
  }

  const year = Number(s.slice(0, 4));

  return year >= 1900 && year <= 2100;
};

const raceDateSchema = v.pipe(
  v.string(),
  v.check(
    isRaceDate,
    "開催日は 1900〜2100 年の実在する日付（YYYY-MM-DD）で指定してください"
  ),
  v.brand("RaceDate")
);

const venueSchema = v.pipe(v.picklist(venues), v.brand("Venue"));

/** 1つの競馬場・1日に行われる競走の数。 */
const raceNumberLimit = 12;

/** レース番号の選択肢。 */
export const raceNumbers: readonly number[] = Array.from(
  { length: raceNumberLimit },
  (_, index) => index + 1
);

/** レース名の上限。画面のエラー文言もこの値から作る。 */
export const raceNameLimit = 64;

const raceNumberSchema = v.pipe(
  v.number(),
  v.integer(),
  v.minValue(1),
  v.maxValue(raceNumberLimit),
  v.brand("RaceNumber")
);

const raceNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1),
  v.maxLength(raceNameLimit)
);

export const raceKeySchema = v.object({
  date: raceDateSchema,
  venue: venueSchema,
  number: raceNumberSchema,
});

export type RaceKey = v.InferOutput<typeof raceKeySchema>;

/** パース結果は入れ子まで readonly（型だけの制約で、実行時には凍結しない）。 */
export const raceSchema = readonlyValue(
  v.object({
    ...raceKeySchema.entries,
    name: v.optional(raceNameSchema),
  })
);

export type Race = v.InferOutput<typeof raceSchema>;

/**
 * 永続化された行からレースを取り出す（ADR-0001）。
 * 3つ組がどれか欠けていれば null、そろっていて値が不正なら例外（破損の検知）。
 * 入力途中の値は raceOfInput を使う。値の検証は契約側で行う。
 */
export const raceOf = (fields: {
  date: string | null;
  name?: string | null;
  number: number | null;
  venue: string | null;
}): Race | null => {
  if (fields.date === null || fields.venue === null || fields.number === null) {
    return null;
  }

  const { date, name, number, venue } = fields;
  const base = { date, number, venue };

  return v.parse(
    raceSchema,
    name === null || name === undefined ? base : { ...base, name }
  );
};

export const raceKey = ({ date, venue, number }: RaceKey) =>
  `${date}/${venue}/${number}`;

/**
 * 文字列の3つ組から RaceKey を作る（URL パラメータなど）。
 * 数値への変換もここで行い、形が違えば null。
 */
export const raceKeyOf = (fields: {
  date: string;
  number: string;
  venue: string;
}): RaceKey | null => {
  if (!/^\d{1,2}$/u.test(fields.number)) {
    return null;
  }

  const parsed = v.safeParse(raceKeySchema, {
    date: fields.date,
    number: Number(fields.number),
    venue: fields.venue,
  });

  return parsed.success ? parsed.output : null;
};

/** 入力途中のレースの4項目。3つ組は入力欄の値なので文字列のまま。 */
export interface RaceInput {
  date: string;
  name: string;
  number: string;
  venue: string;
}

/** raceOfInput の結果。画面は kind をエラー文言とフォーカス先に写すだけ。 */
export type RaceInputResult =
  | { kind: "absent" }
  | { kind: "incomplete" }
  | { kind: "invalid-date" }
  | { kind: "invalid-name" }
  | { kind: "race"; race: Race };

/**
 * 入力途中の値からレースを決める（ADR-0001）。例外を投げないので、画面は結果をそのまま文言にできる。
 * 4項目とも空なら absent、3つ組が欠ければ incomplete、そろっていて読めなければ崩れている欄を返す。
 */
export const raceOfInput = (input: RaceInput): RaceInputResult => {
  const { date, name, number, venue } = input;

  if (date === "" && number === "" && venue === "") {
    // レース名だけ入っている状態も、黙って消さずに不完全として扱う。
    return name.trim() === "" ? { kind: "absent" } : { kind: "incomplete" };
  }

  if (date === "" || number === "" || venue === "") {
    return { kind: "incomplete" };
  }

  const key = raceKeyOf({ date, number, venue });

  if (key === null) {
    // 競馬場とレース番号は選択肢から選ぶので、崩れるのは開催日だけ。
    return raceKeyOf({ date, number: "1", venue: venues[0] }) === null
      ? { kind: "invalid-date" }
      : { kind: "incomplete" };
  }

  const parsed = v.safeParse(
    raceSchema,
    name.trim() === "" ? key : { ...key, name }
  );

  return parsed.success
    ? { kind: "race", race: parsed.output }
    : { kind: "invalid-name" };
};
