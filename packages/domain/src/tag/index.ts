import * as v from "valibot";

import { readonlyValue } from "../readonly";

/** タグの種類。馬・人（騎手／調教師）・主題の3種（要件 §4.2）。 */
export const tagKinds = ["horse", "person", "theme"] as const;

export type TagKind = (typeof tagKinds)[number];

export const tagKindSchema = v.picklist(tagKinds);

/** 新規タグの既定の種類。主題（FR-M5）。 */
export const defaultTagKind: TagKind = "theme";

/** Tag の同一性。レース番号などの素の整数と取り違えないよう brand する。 */
export const tagIdSchema = v.pipe(
  v.number(),
  v.integer(),
  v.minValue(1),
  v.brand("TagId")
);

export type TagId = v.InferOutput<typeof tagIdSchema>;

/** 数値から TagId を作る。DB 行や URL など外から来た id はこれを通す。 */
export const tagId = (value: number): TagId => v.parse(tagIdSchema, value);

/** 文字列から TagId を作る（URL パラメータなど）。整数でなければ null。 */
export const tagIdOf = (raw: string): TagId | null => {
  const parsed = v.safeParse(tagIdSchema, Number(raw));

  return parsed.success ? parsed.output : null;
};

/** 表示形。NFC にし、前後と連続する空白を畳む。DB の name 列に入る形。 */
export const tagDisplayName = (name: string): string =>
  name.normalize("NFC").trim().replaceAll(/\s+/gu, " ");

/**
 * 一意性の判定にだけ使う正規化形。表示形を NFKC で畳んでから小文字化したもの
 * （要件 §4.2）。全角・半角や丸数字のような互換等価の表記揺れも同じタグになる。
 */
export const normalizeTagName = (name: string): string =>
  // 表示形（NFC）は利用者が打った見た目を残し、互換分解はここだけで行う。
  tagDisplayName(name).normalize("NFKC").toLowerCase();

/** タグ名の上限。画面のエラー文言もこの値から作る。 */
export const tagNameLimit = 32;

/** タグ名は1〜32文字。表示形に正規化してから測る。 */
export const tagNameSchema = v.pipe(
  v.string(),
  v.transform(tagDisplayName),
  v.minLength(1),
  v.maxLength(tagNameLimit)
);

/**
 * 本文・タイトルの `#名前`（宣言として書かれたタグ）を取り出す。
 * shortcut: 日本語は空白で単語が切れないため「#イクイノックスは速かった」は助詞込みの名前になる。空白・句読点で区切る運用。
 */
export const extractHashtagNames = (text: string): string[] => {
  const names: string[] = [];
  const seen = new Set<string>();

  for (const match of text.matchAll(
    /(?:^|[\s、。！？,.!?;:])#(?<name>[^\s#、。！？,.!?;:()[\]{}<>"'「」『』【】・…]+)/gu
  )) {
    const display = tagDisplayName(match.groups?.["name"] ?? "");

    if (display === "" || display.length > tagNameLimit) {
      continue;
    }

    const key = normalizeTagName(display);

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    names.push(display);
  }

  return names;
};

/** 本文・タイトルに名前がそのまま出てくる既存タグ（サジェスト用。正規化して部分一致）。 */
export const findMentionedTagNames = (
  text: string,
  tagNames: readonly string[]
): string[] => {
  const haystack = normalizeTagName(text);
  const seen = new Set<string>();
  const found: string[] = [];

  for (const name of tagNames) {
    const key = normalizeTagName(name);

    if (key === "" || seen.has(key)) {
      continue;
    }

    seen.add(key);

    if (haystack.includes(key)) {
      found.push(name);
    }
  }

  return found;
};

/**
 * タグ。同一性は TagId。name は表示形で保持し、正規化形は normalizeTagName で導出する
 * （DB の normalized_name は一意性の判定用。要件 §4.2）。
 * 名前の一意性はユーザーごとに判定するので、ここでは検証しない。
 */
export const tagSchema = readonlyValue(
  v.object({
    id: tagIdSchema,
    name: tagNameSchema,
    kind: tagKindSchema,
  })
);

export type Tag = v.InferOutput<typeof tagSchema>;
