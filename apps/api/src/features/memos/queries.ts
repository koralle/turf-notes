import type {
  MemoDetail,
  MemoListInput,
  MemoRef,
  MemoSummary,
  RaceKey,
  TagSummary,
} from "@turf-notes/api-contract/schemas";
import type { AppDb } from "@turf-notes/db";
import { memoLinks, memos, memoTags, tags } from "@turf-notes/db/schema";
import { excerptOf, headingOf, memoIdSchema } from "@turf-notes/domain";
import type { MemoId, UserId } from "@turf-notes/domain";
import {
  and,
  desc,
  eq,
  exists,
  inArray,
  isNull,
  lt,
  or,
  sql,
} from "drizzle-orm";
import type { SQL, SQLWrapper } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import * as v from "valibot";

import { toRace } from "../../lib/race";

const MEMO_PAGE_SIZE = 20;

interface MemoRow {
  id: MemoId;
  title: string | null;
  body: string;
  raceDate: string | null;
  venue: string | null;
  raceNumber: number | null;
  raceName: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  version: number;
}

const memoColumns = {
  id: memos.id,
  title: memos.title,
  body: memos.body,
  raceDate: memos.raceDate,
  venue: memos.venue,
  raceNumber: memos.raceNumber,
  raceName: memos.raceName,
  createdAt: memos.createdAt,
  updatedAt: memos.updatedAt,
  deletedAt: memos.deletedAt,
  version: memos.version,
};

/**
 * LIKE の部分一致。`%` と `_` はメタ文字なので、検索語の中では打ち消す
 * （`ESCAPE '\'` を付けないと、`%` を含む検索語が全件ヒットになる）。
 */
const likeContains = (column: SQLWrapper, q: string): SQL => {
  const pattern = `%${q.replaceAll(/[%_\\]/gu, (char) => `\\${char}`)}%`;

  return sql`${column} like ${pattern} escape '\\'`;
};

const encodeCursor = (createdAt: Date, id: MemoId): string =>
  `${createdAt.getTime()}_${id}`;

const decodeCursor = (cursor: string): { ms: number; id: MemoId } | null => {
  const separator = cursor.indexOf("_");

  if (separator <= 0) {
    return null;
  }

  const ms = Number(cursor.slice(0, separator));
  const parsed = v.safeParse(memoIdSchema, cursor.slice(separator + 1));

  if (!Number.isFinite(ms) || !parsed.success) {
    return null;
  }

  return { ms, id: parsed.output };
};

/** メモ id の集合に対して、タグと参照件数をまとめて取る。 */
const decorate = async (db: AppDb, rows: MemoRow[]): Promise<MemoSummary[]> => {
  if (rows.length === 0) {
    return [];
  }

  const ids = rows.map((row) => row.id);

  const tagRows = await db
    .select({
      memoId: memoTags.memoId,
      id: tags.id,
      name: tags.name,
      kind: tags.kind,
    })
    .from(memoTags)
    .innerJoin(tags, eq(memoTags.tagId, tags.id))
    .where(inArray(memoTags.memoId, ids));

  const tagsByMemo = new Map<MemoId, TagSummary[]>();

  for (const row of tagRows) {
    const list = tagsByMemo.get(row.memoId) ?? [];
    list.push({ id: row.id, name: row.name, kind: row.kind });
    tagsByMemo.set(row.memoId, list);
  }

  // 両端が生きている参照だけを数える。片方の端だけ削除を無視すると、一覧は「参照 1」
  // なのに詳細の links / backlinks が 0 件になり、数字が食い違う。
  const fromMemo = alias(memos, "from_memo");
  const toMemo = alias(memos, "to_memo");

  const linkRows = await db
    .select({ fromMemoId: memoLinks.fromMemoId, toMemoId: memoLinks.toMemoId })
    .from(memoLinks)
    .innerJoin(fromMemo, eq(fromMemo.id, memoLinks.fromMemoId))
    .innerJoin(toMemo, eq(toMemo.id, memoLinks.toMemoId))
    .where(
      and(
        or(
          inArray(memoLinks.fromMemoId, ids),
          inArray(memoLinks.toMemoId, ids)
        ),
        isNull(fromMemo.deletedAt),
        isNull(toMemo.deletedAt)
      )
    );

  const linkCounts = new Map<MemoId, number>();

  for (const row of linkRows) {
    if (ids.includes(row.fromMemoId)) {
      linkCounts.set(row.fromMemoId, (linkCounts.get(row.fromMemoId) ?? 0) + 1);
    }

    if (ids.includes(row.toMemoId)) {
      linkCounts.set(row.toMemoId, (linkCounts.get(row.toMemoId) ?? 0) + 1);
    }
  }

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    heading: headingOf(row.title, row.body),
    excerpt: excerptOf(row.body),
    createdAt: row.createdAt.getTime(),
    updatedAt: row.updatedAt.getTime(),
    race: toRace(row),
    tags: tagsByMemo.get(row.id) ?? [],
    linkCount: linkCounts.get(row.id) ?? 0,
  }));
};

const baseConditions = (userId: UserId): SQL[] => [
  eq(memos.userId, userId),
  isNull(memos.deletedAt),
];

export const listMemos = async (
  db: AppDb,
  userId: UserId,
  input: MemoListInput
): Promise<{ items: MemoSummary[]; nextCursor: string | null }> => {
  const conditions = baseConditions(userId);

  const q = input.q?.trim() ?? "";

  if (q.length > 0) {
    // SQLite の LIKE は ASCII に対しては大文字小文字を区別しない。
    // 日本語の表記揺れまでは吸収しないが、部分一致としては十分（要件 FR-L3）。
    // 対象は本文・タイトル・タグ名（FR-L3）。
    const tagged = db
      .select({ one: sql`1` })
      .from(memoTags)
      .innerJoin(tags, eq(tags.id, memoTags.tagId))
      .where(and(eq(memoTags.memoId, memos.id), likeContains(tags.name, q)));

    const search = or(
      likeContains(memos.body, q),
      likeContains(memos.title, q),
      exists(tagged)
    );

    /* v8 ignore else -- @preserve or() は引数が 3 つあり必ず SQL を返す（型を満たすためだけの分岐） */
    if (search !== undefined) {
      conditions.push(search);
    }
  }

  for (const id of input.tagIds ?? []) {
    const taggedMemoIds = db
      .select({ id: memoTags.memoId })
      .from(memoTags)
      .where(eq(memoTags.tagId, id));

    conditions.push(inArray(memos.id, taggedMemoIds));
  }

  if (input.race !== undefined) {
    conditions.push(
      eq(memos.raceDate, input.race.date),
      eq(memos.venue, input.race.venue),
      eq(memos.raceNumber, input.race.number)
    );
  }

  const decoded =
    input.cursor === undefined ? null : decodeCursor(input.cursor);

  if (decoded !== null) {
    const cursorDate = new Date(decoded.ms);

    const keyset = or(
      lt(memos.createdAt, cursorDate),
      and(eq(memos.createdAt, cursorDate), lt(memos.id, decoded.id))
    );

    /* v8 ignore else -- @preserve or() は引数が 2 つあり必ず SQL を返す（型を満たすためだけの分岐） */
    if (keyset !== undefined) {
      conditions.push(keyset);
    }
  }

  const rows = await db
    .select(memoColumns)
    .from(memos)
    .where(and(...conditions))
    .orderBy(desc(memos.createdAt), desc(memos.id))
    .limit(MEMO_PAGE_SIZE + 1);

  const hasMore = rows.length > MEMO_PAGE_SIZE;
  const page = hasMore ? rows.slice(0, MEMO_PAGE_SIZE) : rows;
  const last = page.at(-1);

  return {
    items: await decorate(db, page),
    nextCursor:
      hasMore && last !== undefined
        ? encodeCursor(last.createdAt, last.id)
        : null,
  };
};

const findMemo = async (
  db: AppDb,
  userId: UserId,
  id: MemoId
): Promise<MemoRow | null> => {
  const rows = await db
    .select(memoColumns)
    .from(memos)
    .where(and(...baseConditions(userId), eq(memos.id, id)))
    .limit(1);

  return rows[0] ?? null;
};

const toRefs = (
  rows: { id: MemoId; title: string | null; body: string }[]
): MemoRef[] =>
  rows.map((row) => ({
    id: row.id,
    heading: headingOf(row.title, row.body),
  }));

export const getMemoDetail = async (
  db: AppDb,
  userId: UserId,
  id: MemoId
): Promise<MemoDetail | null> => {
  const row = await findMemo(db, userId, id);

  if (row === null) {
    return null;
  }

  const [summary] = await decorate(db, [row]);

  /* v8 ignore if -- @preserve decorate は渡した行と同じ件数の要約を返す（型を満たすためだけの分岐） */
  if (summary === undefined) {
    throw new Error("memo summary was not built");
  }

  const linkRows = await db
    .select({ id: memos.id, title: memos.title, body: memos.body })
    .from(memoLinks)
    .innerJoin(memos, eq(memoLinks.toMemoId, memos.id))
    .where(and(eq(memoLinks.fromMemoId, id), isNull(memos.deletedAt)))
    .orderBy(desc(memos.createdAt));

  const backlinkRows = await db
    .select({ id: memos.id, title: memos.title, body: memos.body })
    .from(memoLinks)
    .innerJoin(memos, eq(memoLinks.fromMemoId, memos.id))
    .where(and(eq(memoLinks.toMemoId, id), isNull(memos.deletedAt)))
    .orderBy(desc(memos.createdAt));

  return {
    ...summary,
    body: row.body,
    version: row.version,
    links: toRefs(linkRows),
    backlinks: toRefs(backlinkRows),
  };
};

export const listMemosForRace = async (
  db: AppDb,
  userId: UserId,
  key: RaceKey
): Promise<MemoSummary[]> => {
  const rows = await db
    .select(memoColumns)
    .from(memos)
    .where(
      and(
        ...baseConditions(userId),
        eq(memos.raceDate, key.date),
        eq(memos.venue, key.venue),
        eq(memos.raceNumber, key.number)
      )
    )
    .orderBy(desc(memos.createdAt))
    .limit(100);

  return await decorate(db, rows);
};
