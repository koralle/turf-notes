import { fc, test } from "@fast-check/vitest";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { memoLinks, memos, memoTags, tags, users } from "@turf-notes/db/schema";
import { memoId, raceKeySchema, userId } from "@turf-notes/domain";
import type { MemoId, UserId } from "@turf-notes/domain";
import { uuidv7 } from "uuidv7";
import * as v from "valibot";
import { beforeEach, describe, expect } from "vite-plus/test";

import { resetTestDb, testDb } from "../../test-db";
import { softDeleteMemo } from "./mutations";
import { getMemoDetail, listMemos } from "./queries";

const owner = userId("user-owner");

/** 決定的な時刻。ページ送りの境目を作るために createdAt を直接入れる。 */
const BASE = 1_700_000_000_000;

/** i 番目のメモの id。uuid の形を満たす決まった値。 */
const idAt = (i: number): MemoId =>
  memoId(`0192f0aa-0000-7000-8000-${String(i).padStart(12, "0")}`);

/** createdAt を指定してメモを入れる。`createMemo` では同じミリ秒を作れないため直接入れる。 */
const insertMemos = async (
  rows: (Omit<typeof memos.$inferInsert, "body" | "userId"> & {
    body?: string;
  })[]
): Promise<void> => {
  await testDb
    .insert(memos)
    .values(rows.map((row) => ({ body: "本文", ...row, userId: owner })));
};

const pageOf = (items: { id: MemoId }[]): MemoId[] => items.map((m) => m.id);

/**
 * property のケースごとに別のユーザーを作る。ケースは同じ DB を使い回すので、
 * 前のケースの行がページ送りに混ざらないよう所有者で切る。
 */
const insertOwner = async (): Promise<UserId> => {
  const id = userId(`user-${uuidv7()}`);

  await testDb
    .insert(users)
    .values({ email: `${id}@example.com`, id, name: "Owner" });

  return id;
};

/** ページを最後まで辿り、返ってきたメモを順に集める。 */
const collectAllMemos = async (
  caseOwner: UserId,
  cursor?: string
): Promise<MemoSummary[]> => {
  const page = await listMemos(
    testDb,
    caseOwner,
    cursor === undefined ? {} : { cursor }
  );

  return page.nextCursor === null
    ? page.items
    : [...page.items, ...(await collectAllMemos(caseOwner, page.nextCursor))];
};

beforeEach(async () => {
  await resetTestDb();
  await testDb
    .insert(users)
    .values({ email: "owner@example.com", id: owner, name: "Owner" });
});

describe("listMemos のページ送り", () => {
  test("21 件を 20 + 1 に分け、重複も抜けもない", async () => {
    await insertMemos(
      Array.from({ length: 21 }, (_, i) => ({
        createdAt: new Date(BASE + i),
        id: idAt(i),
      }))
    );

    const first = await listMemos(testDb, owner, {});
    expect(pageOf(first.items)).toHaveLength(20);
    expect(first.items[0]?.id).toBe(idAt(20));

    if (first.nextCursor === null) {
      throw new Error("21 件あるのに nextCursor が null");
    }

    const second = await listMemos(testDb, owner, { cursor: first.nextCursor });
    expect(pageOf(second.items)).toStrictEqual([idAt(0)]);
    expect(second.nextCursor).toBeNull();

    expect(
      [...pageOf(first.items), ...pageOf(second.items)].toSorted()
    ).toStrictEqual(Array.from({ length: 21 }, (_, i) => idAt(i)).toSorted());
  });

  test("同じ createdAt のメモがあっても、境目で重複も抜けもない", async () => {
    // 最後の 2 件を同じミリ秒にする。id の順でしか区別できない境目を作る。
    await insertMemos(
      Array.from({ length: 21 }, (_, i) => ({
        createdAt: new Date(i >= 19 ? BASE + 19 : BASE + i),
        id: idAt(i),
      }))
    );

    const first = await listMemos(testDb, owner, {});

    if (first.nextCursor === null) {
      throw new Error("21 件あるのに nextCursor が null");
    }

    const second = await listMemos(testDb, owner, { cursor: first.nextCursor });
    const seen = [...pageOf(first.items), ...pageOf(second.items)];

    expect(seen).toHaveLength(21);
    expect(new Set(seen).size).toBe(21);
  });

  test("壊れた cursor は 1 ページ目として扱う", async () => {
    await insertMemos([{ createdAt: new Date(BASE), id: idAt(0) }]);

    const plain = await listMemos(testDb, owner, {});
    const broken = await listMemos(testDb, owner, { cursor: "not-a-cursor" });
    // `_` で始まる cursor は時刻が空文字になり、Number("") が 0 を通ってしまう。
    const emptyMs = await listMemos(testDb, owner, { cursor: `_${idAt(0)}` });

    const nonNumericMs = await listMemos(testDb, owner, {
      cursor: `abc_${idAt(0)}`,
    });

    const invalidId = await listMemos(testDb, owner, {
      cursor: "123_not-a-memo-id",
    });

    expect(broken).toStrictEqual(plain);
    expect(emptyMs).toStrictEqual(plain);
    expect(nonNumericMs).toStrictEqual(plain);
    expect(invalidId).toStrictEqual(plain);
  });

  test("1 ページ分ちょうどの件数なら nextCursor は null", async () => {
    await insertMemos(
      Array.from({ length: 20 }, (_, i) => ({
        createdAt: new Date(BASE + i),
        id: idAt(i),
      }))
    );

    const page = await listMemos(testDb, owner, {});

    // 新しい順なので、20 件全部が逆順で返る。
    expect(pageOf(page.items)).toStrictEqual(
      Array.from({ length: 20 }, (_, i) => idAt(19 - i))
    );
    expect(page.nextCursor).toBeNull();
  });

  test("投稿日時に加えて更新日時も返す", async () => {
    await insertMemos([
      {
        createdAt: new Date(BASE),
        id: idAt(0),
        updatedAt: new Date(BASE + 10_000),
      },
    ]);

    const page = await listMemos(testDb, owner, {});

    expect(page.items[0]?.createdAt).toBe(BASE);
    expect(page.items[0]?.updatedAt).toBe(BASE + 10_000);
  });
});

describe("listMemos の絞り込み", () => {
  test("タイトルでも検索できる", async () => {
    await insertMemos([
      {
        body: "本文には無い語",
        createdAt: new Date(BASE),
        id: idAt(0),
        title: "天皇賞（秋）",
      },
      { body: "ふつうの本文", createdAt: new Date(BASE + 1), id: idAt(1) },
    ]);

    expect(
      pageOf((await listMemos(testDb, owner, { q: "天皇賞" })).items)
    ).toStrictEqual([idAt(0)]);
  });

  test("検索語の前後の空白は無視する", async () => {
    await insertMemos([
      {
        createdAt: new Date(BASE),
        id: idAt(0),
        title: "天皇賞（秋）",
      },
    ]);

    expect(
      pageOf((await listMemos(testDb, owner, { q: "  天皇賞  " })).items)
    ).toStrictEqual([idAt(0)]);
  });

  test("tagIds は指定したタグを全部持つメモだけを返す", async () => {
    const [horse, theme] = await testDb
      .insert(tags)
      .values([
        {
          kind: "horse",
          name: "ソダシ",
          normalizedName: "ソダシ",
          userId: owner,
        },
        { kind: "theme", name: "展開", normalizedName: "展開", userId: owner },
      ])
      .returning();

    if (horse === undefined || theme === undefined) {
      throw new Error("tag insert failed");
    }

    await insertMemos([
      { createdAt: new Date(BASE), id: idAt(0) },
      { createdAt: new Date(BASE + 1), id: idAt(1) },
      { createdAt: new Date(BASE + 2), id: idAt(2) },
    ]);
    await testDb.insert(memoTags).values([
      { memoId: idAt(0), tagId: horse.id },
      { memoId: idAt(1), tagId: horse.id },
      { memoId: idAt(1), tagId: theme.id },
    ]);

    expect(
      pageOf((await listMemos(testDb, owner, { tagIds: [horse.id] })).items)
    ).toStrictEqual([idAt(1), idAt(0)]);
    expect(
      pageOf(
        (await listMemos(testDb, owner, { tagIds: [horse.id, theme.id] })).items
      )
    ).toStrictEqual([idAt(1)]);
  });

  test("race は開催日・競馬場・番号の 3 つが揃ったメモだけを返す", async () => {
    await insertMemos([
      {
        createdAt: new Date(BASE),
        id: idAt(0),
        raceDate: "2026-11-02",
        raceNumber: 11,
        venue: "東京",
      },
      {
        createdAt: new Date(BASE + 1),
        id: idAt(1),
        raceDate: "2026-11-02",
        raceNumber: 11,
        venue: "京都",
      },
      {
        createdAt: new Date(BASE + 2),
        id: idAt(2),
        raceDate: "2026-11-02",
        raceNumber: 12,
        venue: "東京",
      },
    ]);

    const found = await listMemos(testDb, owner, {
      race: v.parse(raceKeySchema, {
        date: "2026-11-02",
        number: 11,
        venue: "東京",
      }),
    });

    expect(pageOf(found.items)).toStrictEqual([idAt(0)]);
  });
});

describe("参照の件数と向き", () => {
  test("links は参照先、backlinks は参照元を返す", async () => {
    await insertMemos([
      { body: "参照先", createdAt: new Date(BASE), id: idAt(0) },
      { body: "参照元", createdAt: new Date(BASE + 1), id: idAt(1) },
    ]);
    await testDb
      .insert(memoLinks)
      .values({ fromMemoId: idAt(1), toMemoId: idAt(0) });

    const source = await getMemoDetail(testDb, owner, idAt(1));
    expect(source?.links.map((ref) => ref.id)).toStrictEqual([idAt(0)]);
    expect(source?.backlinks).toStrictEqual([]);

    const target = await getMemoDetail(testDb, owner, idAt(0));
    expect(target?.links).toStrictEqual([]);
    expect(target?.backlinks.map((ref) => ref.id)).toStrictEqual([idAt(1)]);
  });

  test("参照元を削除すると backlinks から消える", async () => {
    await insertMemos([
      { body: "参照先", createdAt: new Date(BASE), id: idAt(0) },
      { body: "参照元", createdAt: new Date(BASE + 1), id: idAt(1) },
    ]);
    await testDb
      .insert(memoLinks)
      .values({ fromMemoId: idAt(1), toMemoId: idAt(0) });

    await softDeleteMemo(testDb, owner, idAt(1));

    const target = await getMemoDetail(testDb, owner, idAt(0));
    expect(target?.backlinks).toStrictEqual([]);
    expect(target?.linkCount).toBe(0);
  });

  test("参照先を削除すると、一覧の件数も詳細の links も減る", async () => {
    await insertMemos([
      { createdAt: new Date(BASE), id: idAt(0) },
      { createdAt: new Date(BASE + 1), id: idAt(1) },
    ]);
    await testDb
      .insert(memoLinks)
      .values({ fromMemoId: idAt(1), toMemoId: idAt(0) });

    const before = await listMemos(testDb, owner, {});
    expect(before.items.find((m) => m.id === idAt(1))?.linkCount).toBe(1);

    await softDeleteMemo(testDb, owner, idAt(0));

    const after = await listMemos(testDb, owner, {});
    expect(after.items.find((m) => m.id === idAt(1))?.linkCount).toBe(0);

    const detail = await getMemoDetail(testDb, owner, idAt(1));
    expect(detail?.links).toStrictEqual([]);
    expect(detail?.linkCount).toBe(0);
  });

  // 一覧の件数は、ページに乗っているメモと乗っていないメモの参照を両方向に数える。
  test("ページに乗らないメモとの参照も件数に入る", async () => {
    await insertMemos([
      { body: "検索語", createdAt: new Date(BASE), id: idAt(0) },
      { createdAt: new Date(BASE + 1), id: idAt(1) },
    ]);
    await testDb.insert(memoLinks).values([
      { fromMemoId: idAt(0), toMemoId: idAt(1) },
      { fromMemoId: idAt(1), toMemoId: idAt(0) },
    ]);

    const page = await listMemos(testDb, owner, { q: "検索語" });

    expect(pageOf(page.items)).toStrictEqual([idAt(0)]);
    expect(page.items[0]?.linkCount).toBe(2);
  });
});

describe("listMemos のページ送り（property）", () => {
  // ページ送りが起きる件数（1 ページは 20 件）と、createdAt の同点を作る範囲。
  const anyCreatedAtOffsets = fc.array(fc.integer({ max: 2, min: 0 }), {
    minLength: 21,
  });

  test.prop([anyCreatedAtOffsets], { numRuns: 20 })(
    "最後まで辿ると全件が重複も抜けもなく、常に投稿日時の降順で揃う（FR-L1・FR-L2）",
    async (offsets) => {
      // Arrange
      const caseOwner = await insertOwner();
      const expected = offsets.map(() => memoId(uuidv7()));

      await testDb.insert(memos).values(
        expected.map((id, index) => ({
          body: "本文",
          createdAt: new Date(BASE + (offsets[index] ?? 0)),
          id,
          userId: caseOwner,
        }))
      );

      // Act
      const collected = await collectAllMemos(caseOwner);
      const seen = pageOf(collected);

      // Assert
      expect(seen).toHaveLength(expected.length);
      expect(new Set(seen)).toStrictEqual(new Set(expected));
      // 並びは投稿日時の降順（FR-L1）。
      const createdAts = collected.map((memo) => memo.createdAt);
      expect(createdAts).toStrictEqual(
        createdAts.toSorted((left, right) => right - left)
      );
    }
  );
});

describe("listMemos の検索（property）", () => {
  // LIKE のメタ文字（% _ \）を必ず 1 つ含む検索語。
  const anyLikeMetaQuery = fc
    .tuple(fc.constantFrom("%", "_", "\\"), fc.string())
    .map(([meta, rest]) => meta + rest);

  test.prop([anyLikeMetaQuery], { numRuns: 20 })(
    "メタ文字を含む検索語は文字どおりに扱い、その文字を含まないメモを返さない",
    async (q) => {
      // Arrange
      const caseOwner = await insertOwner();
      const hit = memoId(uuidv7());
      const decoy = memoId(uuidv7());

      await testDb.insert(memos).values([
        {
          body: `あ${q}い`,
          createdAt: new Date(BASE),
          id: hit,
          userId: caseOwner,
        },
        {
          // メタ文字を普通の文字に置き換えた本文。検索語をそのまま含まない。
          body: `あ${q.replaceAll(/[%_\\]/gu, "x")}い`,
          createdAt: new Date(BASE + 1),
          id: decoy,
          userId: caseOwner,
        },
      ]);

      // Act
      const found = pageOf((await listMemos(testDb, caseOwner, { q })).items);

      // Assert
      expect(found).toContain(hit);
      expect(found).not.toContain(decoy);
    }
  );
});
