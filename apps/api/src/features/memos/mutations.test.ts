import { fc, test } from "@fast-check/vitest";
import type { MemoCreateInput } from "@turf-notes/api-contract/schemas";
import { memos, tags, users } from "@turf-notes/db/schema";
import { memoId, userId } from "@turf-notes/domain";
import type { MemoId } from "@turf-notes/domain";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, vi } from "vite-plus/test";

import { freezeDate, resetTestDb, testDb } from "../../test-db";
import { createMemo, softDeleteMemo, updateMemo } from "./mutations";
import { getMemoDetail } from "./queries";

const owner = userId("user-owner");
const stranger = userId("user-stranger");

const rowOf = async (id: MemoId) => {
  const rows = await testDb
    .select({ body: memos.body, version: memos.version })
    .from(memos)
    .where(eq(memos.id, id));

  return rows[0];
};

/** 作成に成功したときの id を取り出す。 */
const createOk = async (input: MemoCreateInput): Promise<MemoId> => {
  const result = await createMemo(testDb, owner, input);

  if (result.kind !== "ok") {
    throw new Error(`createMemo failed: ${result.kind}`);
  }

  return result.id;
};

/** メモ本文として通る文字列（1 文字以上）。 */
const anyBody = fc.string({ minLength: 1 });

/** 生成した添字で引く。範囲外ならテストの前提が崩れているので落とす。 */
const at = <T>(items: readonly T[], index: number): T => {
  const item = items[index];

  if (item === undefined) {
    throw new Error(`out of range: ${index}`);
  }

  return item;
};

/** テスト用にタグを 4 つ作り、id を返す。 */
const insertTags = async (count: number) => {
  const rows = await testDb
    .insert(tags)
    .values(
      Array.from({ length: count }, (_, index) => ({
        kind: "theme" as const,
        name: `タグ${index}`,
        normalizedName: `タグ${index}`,
        userId: owner,
      }))
    )
    .returning({ id: tags.id });

  return rows.map((row) => row.id);
};

beforeEach(async () => {
  await resetTestDb();
  await testDb.insert(users).values([
    { email: "owner@example.com", id: owner, name: "Owner" },
    { email: "stranger@example.com", id: stranger, name: "Stranger" },
  ]);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("updateMemo", () => {
  test("読み込んだ版番号と一致すれば保存でき、版番号が1増える", async () => {
    const id = await createOk({ body: "道中で力みが出た。" });
    await expect(rowOf(id)).resolves.toStrictEqual({
      body: "道中で力みが出た。",
      version: 0,
    });

    await expect(
      updateMemo(testDb, owner, {
        body: "直線で伸びた。",
        id,
        version: 0,
      })
    ).resolves.toStrictEqual({ kind: "ok" });
    await expect(rowOf(id)).resolves.toStrictEqual({
      body: "直線で伸びた。",
      version: 1,
    });
  });

  test("古い版番号では保存せず conflict を返す", async () => {
    const id = await createOk({ body: "一回目" });
    await updateMemo(testDb, owner, { body: "二回目", id, version: 0 });

    await expect(
      updateMemo(testDb, owner, { body: "古い内容", id, version: 0 })
    ).resolves.toStrictEqual({ kind: "conflict" });
    await expect(rowOf(id)).resolves.toStrictEqual({
      body: "二回目",
      version: 1,
    });
  });

  test("存在しないメモは not-found", async () => {
    await expect(
      updateMemo(testDb, owner, {
        body: "本文",
        id: memoId("0192f0aa-0000-7000-8000-0000000000ff"),
        version: 0,
      })
    ).resolves.toStrictEqual({ kind: "not-found" });
  });

  test("削除済みのメモは not-found（別タブで削除された場合）", async () => {
    const id = await createOk({ body: "削除される" });
    await softDeleteMemo(testDb, owner, id);

    await expect(
      updateMemo(testDb, owner, { body: "あとから保存", id, version: 0 })
    ).resolves.toStrictEqual({ kind: "not-found" });
  });

  test("他のユーザーのメモは not-found（版番号が合っていても書けない）", async () => {
    const id = await createOk({ body: "持ち主のメモ" });

    await expect(
      updateMemo(testDb, stranger, { body: "横取り", id, version: 0 })
    ).resolves.toStrictEqual({ kind: "not-found" });
    await expect(rowOf(id)).resolves.toStrictEqual({
      body: "持ち主のメモ",
      version: 0,
    });
  });
});

describe("createMemo", () => {
  test("自分が持っていないタグは付けられない", async () => {
    const [foreign] = await testDb
      .insert(tags)
      .values({
        kind: "horse",
        name: "他人のタグ",
        normalizedName: "他人のタグ",
        userId: stranger,
      })
      .returning();

    if (foreign === undefined) {
      throw new Error("tag insert failed");
    }

    await expect(
      createMemo(testDb, owner, { body: "本文", tagIds: [foreign.id] })
    ).resolves.toStrictEqual({ kind: "tag-not-found" });
  });

  test("削除済みのメモは参照先にできない", async () => {
    const id = await createOk({ body: "参照先" });
    await softDeleteMemo(testDb, owner, id);

    await expect(
      createMemo(testDb, owner, { body: "参照元", linkIds: [id] })
    ).resolves.toStrictEqual({ kind: "link-not-found" });
  });

  test("作成直後は投稿日時と更新日時が同じ", async () => {
    const id = await createOk({ body: "本文" });

    const [row] = await testDb
      .select({ createdAt: memos.createdAt, updatedAt: memos.updatedAt })
      .from(memos)
      .where(eq(memos.id, id));

    if (row === undefined) {
      throw new Error("createMemo の行が見つからない");
    }

    expect(row.updatedAt.getTime()).toBe(row.createdAt.getTime());
  });
});

describe("updateMemo の更新日時", () => {
  test("保存すると更新日時が進み、詳細に返る", async () => {
    const createdAt = Date.parse("2020-01-01T00:00:00Z");
    const savedAt = createdAt + 60_000;
    freezeDate(createdAt);

    const id = await createOk({ body: "最初の本文" });
    vi.setSystemTime(savedAt);

    await expect(
      updateMemo(testDb, owner, { body: "直した本文", id, version: 0 })
    ).resolves.toStrictEqual({ kind: "ok" });

    const detail = await getMemoDetail(testDb, owner, id);

    if (detail === null) {
      throw new Error("更新したメモの詳細が見つからない");
    }

    expect(detail.createdAt).toBe(createdAt);
    expect(detail.updatedAt).toBe(savedAt);
  });
});

describe("updateMemo の楽観ロック（property）", () => {
  // DB への往復を伴うプロパティテストは反復回数を絞る（既定の 100 回は CI では制限時間を超える）。
  const dbPropParams = { numRuns: 20 };

  test.prop([anyBody, fc.integer({ max: 4, min: 0 })], dbPropParams)(
    "版番号が一致していれば必ず保存され、版番号が 1 増える",
    async (body, saved) => {
      // Arrange
      const id = await createOk({ body: "最初の本文" });
      // 版番号だけを進めたいので、更新を繰り返さず行を直接書き換える。
      await testDb
        .update(memos)
        .set({ version: saved })
        .where(eq(memos.id, id));

      // Act
      const result = await updateMemo(testDb, owner, {
        body,
        id,
        version: saved,
      });

      // Assert
      expect(result).toStrictEqual({ kind: "ok" });
      await expect(rowOf(id)).resolves.toStrictEqual({
        body,
        version: saved + 1,
      });
    }
  );

  test.prop([anyBody, anyBody, fc.integer({ max: 4, min: 1 })], dbPropParams)(
    "版番号が一致しなければ必ず conflict を返し、内容も版番号も変えない",
    async (savedBody, staleBody, version) => {
      // Arrange
      const id = await createOk({ body: savedBody });

      // Act
      const result = await updateMemo(testDb, owner, {
        body: staleBody,
        id,
        version,
      });

      // Assert
      expect(result).toStrictEqual({ kind: "conflict" });
      await expect(rowOf(id)).resolves.toStrictEqual({
        body: savedBody,
        version: 0,
      });
    }
  );

  // 1 ケースで 10 往復ほど DB を叩くので、回数だけ絞る。
  test.prop(
    [
      fc.uniqueArray(fc.integer({ max: 3, min: 0 }), { maxLength: 3 }),
      fc.uniqueArray(fc.integer({ max: 1, min: 0 }), { maxLength: 2 }),
    ],
    { numRuns: 10 }
  )(
    "更新するとタグと参照は指定した集合に丸ごと差し替わる",
    async (tagIndexes, linkIndexes) => {
      // Arrange
      const tagIds = await insertTags(4);

      const linkTargets = await Promise.all(
        Array.from(
          { length: 2 },
          async () => await createOk({ body: "参照先" })
        )
      );

      const id = await createOk({ body: "差し替え前" });

      // Act
      const result = await updateMemo(testDb, owner, {
        body: "差し替え後",
        id,
        linkIds: linkIndexes.map((index) => at(linkTargets, index)),
        tagIds: tagIndexes.map((index) => at(tagIds, index)),
        version: 0,
      });

      // Assert
      expect(result).toStrictEqual({ kind: "ok" });

      const detail = await getMemoDetail(testDb, owner, id);

      expect(new Set(detail?.tags.map((tag) => tag.id))).toStrictEqual(
        new Set(tagIndexes.map((index) => at(tagIds, index)))
      );
      expect(new Set(detail?.links.map((ref) => ref.id))).toStrictEqual(
        new Set(linkIndexes.map((index) => at(linkTargets, index)))
      );
    }
  );
});

describe("本文のハッシュタグ", () => {
  test("作成時に #名前 の既存タグを付け、素の言及だけでは付けない", async () => {
    const tagIds = await insertTags(2);

    const declared = await createOk({ body: "直線で伸びた #タグ1 終わり" });
    const mentioned = await createOk({ body: "タグ0の話" });
    const unknown = await createOk({ body: "#まだ無いタグ" });

    const declaredDetail = await getMemoDetail(testDb, owner, declared);
    const mentionedDetail = await getMemoDetail(testDb, owner, mentioned);
    const unknownDetail = await getMemoDetail(testDb, owner, unknown);

    expect(declaredDetail?.tags.map((tag) => tag.id)).toStrictEqual([
      at(tagIds, 1),
    ]);
    expect(mentionedDetail?.tags).toStrictEqual([]);
    expect(unknownDetail?.tags).toStrictEqual([]);

    const allTags = await testDb
      .select({ id: tags.id })
      .from(tags)
      .where(eq(tags.userId, owner));

    expect(allTags).toHaveLength(2);
  });

  test("更新で本文を差し替えるとハッシュタグの付け外しも入れ替わる", async () => {
    const tagIds = await insertTags(1);
    const id = await createOk({ body: "差し替え前" });

    await updateMemo(testDb, owner, {
      body: "差し替え後 #タグ0",
      id,
      version: 0,
    });

    const attached = await getMemoDetail(testDb, owner, id);

    expect(attached?.tags.map((tag) => tag.id)).toStrictEqual([at(tagIds, 0)]);

    await updateMemo(testDb, owner, { body: "宣言なし", id, version: 1 });

    const detached = await getMemoDetail(testDb, owner, id);

    expect(detached?.tags).toStrictEqual([]);
  });
});
