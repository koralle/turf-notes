import type {
  TagSummary,
  TagWithCount,
} from "@turf-notes/api-contract/schemas";
import type { AppDb } from "@turf-notes/db";
import { memos, memoTags, tags } from "@turf-notes/db/schema";
import {
  normalizeTagName,
  tagDisplayName,
  tagSchema,
} from "@turf-notes/domain";
import type { TagId, TagKind, UserId } from "@turf-notes/domain";
import { and, count, eq, isNull, ne, sql } from "drizzle-orm";
import * as v from "valibot";

export const listTags = async (
  db: AppDb,
  userId: UserId
): Promise<TagWithCount[]> => {
  const rows = await db
    .select({
      id: tags.id,
      name: tags.name,
      kind: tags.kind,
      // 削除済みメモは結合で NULL になるので、件数と最終利用日時は結合相手から取る。
      memoCount: count(memos.id),
      // タグを付けた日時（メモの作成日時ではない）。削除済みのメモしか無ければ null。
      // Drizzle の SQLiteTimestamp は max() に対して Date デコーダを噛ませない場合があるため、
      // 数値の Unix ms として明示的にデコードする（未結合時は null）。
      lastUsedAt:
        sql`max(case when ${memos.id} is not null then ${memoTags.addedAt} end)`
          .mapWith(Number)
          .nullable(),
    })
    .from(tags)
    .leftJoin(memoTags, eq(memoTags.tagId, tags.id))
    .leftJoin(
      memos,
      and(eq(memos.id, memoTags.memoId), isNull(memos.deletedAt))
    )
    .where(eq(tags.userId, userId))
    .groupBy(tags.id)
    .orderBy(tags.kind, tags.name);

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    kind: row.kind,
    memoCount: row.memoCount,
    lastUsedAt: row.lastUsedAt,
  }));
};

/**
 * タグを作る。同じ正規化名が既にあればそれを返す（種類の変更はしない）。
 */
export const createTag = async (
  db: AppDb,
  userId: UserId,
  name: string,
  kind: TagKind
): Promise<TagSummary> => {
  const display = tagDisplayName(name);
  const normalizedName = normalizeTagName(display);

  await db
    .insert(tags)
    .values({ userId, kind, name: display, normalizedName })
    .onConflictDoNothing();

  const rows = await db
    .select({ id: tags.id, name: tags.name, kind: tags.kind })
    .from(tags)
    .where(
      and(eq(tags.userId, userId), eq(tags.normalizedName, normalizedName))
    )
    .limit(1);

  const [row] = rows;

  /* v8 ignore if -- @preserve onConflictDoNothing の直後なので同じ正規化名の行は必ずある（同時削除の競合を除く） */
  if (row === undefined) {
    throw new Error("tag insert failed");
  }

  // 書き込み境界。保存した名前が Tag の不変条件（表示形）を満たすことを確かめる。
  return v.parse(tagSchema, { id: row.id, name: row.name, kind: row.kind });
};

export type UpdateTagResult =
  | { kind: "ok"; tag: TagSummary }
  | { kind: "not-found" }
  | { kind: "name-conflict" };

/**
 * 名前と種類を編集する。同一性は id のまま（名前の変更でタグは入れ替わらない）。
 * 正規化形が別のタグと重なる場合は統合せず、conflict を返す。
 */
export const updateTag = async (
  db: AppDb,
  userId: UserId,
  id: TagId,
  name: string,
  kind: TagKind
): Promise<UpdateTagResult> => {
  const display = tagDisplayName(name);
  const normalizedName = normalizeTagName(display);

  const own = await db
    .select({ id: tags.id })
    .from(tags)
    .where(and(eq(tags.id, id), eq(tags.userId, userId)))
    .limit(1);

  if (own.length === 0) {
    return { kind: "not-found" };
  }

  // 自分以外で正規化形が重なるタグがあると、一意制約に当たる前に止められる。
  // 表示形だけの変更（大文字小文字・全角半角）はここに当たらない。
  const clash = await db
    .select({ id: tags.id })
    .from(tags)
    .where(
      and(
        eq(tags.userId, userId),
        eq(tags.normalizedName, normalizedName),
        ne(tags.id, id)
      )
    )
    .limit(1);

  if (clash.length > 0) {
    return { kind: "name-conflict" };
  }

  try {
    const updated = await db
      .update(tags)
      .set({ kind, name: display, normalizedName, updatedAt: new Date() })
      .where(and(eq(tags.id, id), eq(tags.userId, userId)))
      .returning({ id: tags.id, kind: tags.kind, name: tags.name });

    const [row] = updated;

    /* v8 ignore if -- @preserve own の確認直後に消えるのは同時削除の競合だけ */
    if (row === undefined) {
      return { kind: "not-found" };
    }

    return {
      kind: "ok",
      tag: v.parse(tagSchema, { id: row.id, name: row.name, kind: row.kind }),
    };
  } catch (error) {
    // 先の確認と更新の間に別の保存が割り込むと一意制約に当たる。それも conflict として返す。
    // Drizzle はドライバの例外を cause に包むので、原因の鎖を辿って一意制約違反かを見る。
    let current: unknown = error;

    while (current instanceof Error) {
      if (current.message.includes("UNIQUE constraint failed")) {
        return { kind: "name-conflict" };
      }

      current = current.cause;
    }

    throw error;
  }
};

/**
 * タグを物理削除する。メモ自体は残し、タグ付け（memo_tags）だけを外す。
 * 論理削除にしないのは、削除した名前をそのまま再作成できるようにするため（ADR-0007）。
 */
export const deleteTag = async (
  db: AppDb,
  userId: UserId,
  id: TagId
): Promise<boolean> => {
  const own = await db
    .select({ id: tags.id })
    .from(tags)
    .where(and(eq(tags.id, id), eq(tags.userId, userId)))
    .limit(1);

  if (own.length === 0) {
    return false;
  }

  await db.transaction(async (tx) => {
    // memo_tags は FK の cascade でも消えるが、明示的に外して意図を読める形にする。
    await tx.delete(memoTags).where(eq(memoTags.tagId, id));
    await tx.delete(tags).where(and(eq(tags.id, id), eq(tags.userId, userId)));
  });

  return true;
};
