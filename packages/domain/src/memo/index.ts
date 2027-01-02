import * as v from "valibot";

import { raceSchema } from "../race";
import { readonlyValue } from "../readonly";
import { tagIdSchema } from "../tag";

/** Memo の同一性。他の uuid（ユーザー・セッションなど）と取り違えないよう brand する。 */
export const memoIdSchema = v.pipe(v.string(), v.uuid(), v.brand("MemoId"));

export type MemoId = v.InferOutput<typeof memoIdSchema>;

/** 文字列から MemoId を作る。DB 行など外から来た id はこれを通す。 */
export const memoId = (value: string): MemoId => v.parse(memoIdSchema, value);

/** 文字列から MemoId を作る（URL パラメータなど）。uuid でなければ null。 */
export const memoIdOf = (raw: string): MemoId | null => {
  const parsed = v.safeParse(memoIdSchema, raw);

  return parsed.success ? parsed.output : null;
};

/**
 * Memo の項目の上限（要件 §4.1・§7）。画面の事前検証と文言もこの値から作る。
 */
export const memoLimits = {
  body: 65_536,
  links: 50,
  tags: 20,
  title: 200,
} as const;

/** 任意の表題。未入力のときは本文の1行目を表示上の見出しに使う（GLOSSARY: Title）。 */
export const memoTitleSchema = v.nullable(
  v.pipe(v.string(), v.maxLength(memoLimits.title))
);

/** 本文は1文字以上必須（要件 FR-M1）。 */
export const memoBodySchema = v.pipe(
  v.string(),
  v.minLength(1),
  v.maxLength(memoLimits.body)
);

/** 1つのメモが持てるタグ・参照の上限。同じタグ・同じ参照先を二度持つことはない。 */
const tagIdsSchema = v.pipe(
  v.array(tagIdSchema),
  v.maxLength(memoLimits.tags),
  v.check(
    (ids) => new Set(ids).size === ids.length,
    "同じタグを重複して指定できません"
  )
);

const linkIdsSchema = v.pipe(
  v.array(memoIdSchema),
  v.maxLength(memoLimits.links),
  v.check(
    (ids) => new Set(ids).size === ids.length,
    "同じメモを重複して参照できません"
  )
);

/**
 * Memo の内容。id を持たない。
 * タイトル・レース情報・タグ・参照はすべて任意で、本文だけが必須（要件 FR-M1）。
 */
const memoWriteEntries = {
  body: memoBodySchema,
  title: v.optional(memoTitleSchema),
  race: v.optional(v.nullable(raceSchema)),
  tagIds: v.optional(tagIdsSchema),
  linkIds: v.optional(linkIdsSchema),
};

/** パース結果は入れ子まで readonly（型だけの制約で、実行時には凍結しない）。 */
export const memoWriteSchema = readonlyValue(v.object(memoWriteEntries));

export type MemoWrite = v.InferOutput<typeof memoWriteSchema>;

/**
 * 版番号。編集画面が読み込んだ時点の値で、保存時に一致していなければ拒否する
 * （楽観ロック）。利用者が値を意識することはない。
 */
export const memoVersionSchema = v.pipe(v.number(), v.integer(), v.minValue(0));

export type MemoVersion = v.InferOutput<typeof memoVersionSchema>;

/**
 * メモ。同一性は MemoId で、内容は丸ごと差し替えられる。
 * 自分自身への参照は持てない（MemoLink は別の Memo への参照）。
 */
export const memoSchema = v.pipe(
  readonlyValue(
    v.object({
      id: memoIdSchema,
      version: memoVersionSchema,
      ...memoWriteEntries,
    })
  ),
  v.check(
    (memo) => !(memo.linkIds ?? []).includes(memo.id),
    "自分自身は参照できません"
  )
);

export type Memo = v.InferOutput<typeof memoSchema>;

/**
 * Markdown エディタは記号をバックスラッシュでエスケープして保存する。
 * 見出しや抜粋は描画せずに見せるので、エスケープだけを文字へ戻す。
 * コードスパン・コードフェンス内のバックスラッシュはエスケープではないので残す。
 */
const markdownEscape =
  /(?<ticks>`+)[\s\S]*?\k<ticks>|\\(?<char>[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/gu;

const unescapeMarkdown = (text: string) =>
  text.replaceAll(
    markdownEscape,
    (match, ticks: string | undefined, char: string | undefined) =>
      ticks === undefined && char !== undefined ? char : match
  );

/** 一覧・参照で使う見出し。タイトルが無ければ本文の最初の非空行。 */
export const headingOf = (title: string | null, body: string): string => {
  const trimmedTitle = title?.trim() ?? "";

  if (trimmedTitle.length > 0) {
    return trimmedTitle;
  }

  const firstLine =
    body.split("\n").find((line) => line.trim().length > 0) ?? "";

  return unescapeMarkdown(firstLine.trim().slice(0, 160)).slice(0, 80);
};

/** 一覧に出す本文の抜粋。改行は畳む。 */
export const excerptOf = (body: string): string =>
  unescapeMarkdown(body.replaceAll(/\s+/gu, " ").trim().slice(0, 300)).slice(
    0,
    120
  );
