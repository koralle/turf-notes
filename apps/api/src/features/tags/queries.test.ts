import { fc, test } from "@fast-check/vitest";
import { memos, memoTags, tags, users } from "@turf-notes/db/schema";
import {
  memoId,
  normalizeTagName,
  tagDisplayName,
  tagId,
  tagKinds,
  userId,
} from "@turf-notes/domain";
import { and, eq } from "drizzle-orm";
import { beforeEach, describe, expect } from "vite-plus/test";

import { resetTestDb, testDb } from "../../test-db";
import { createTag, deleteTag, updateTag } from "./queries";

const owner = userId("user-owner");
const stranger = userId("user-stranger");

// 大文字小文字・半角全角・丸数字・半角カナが混ざる文字で名前を作る。
// 末尾に A を足すので、正規化しても空にはならない。
const nameChars = "ソダシabAB \u3000①１ｶ".split("");

const anyName = fc
  .array(fc.constantFrom(...nameChars))
  .map((chars) => `${chars.join("")}A`);

/** ASCII の可視文字を全角にした文字列（NFKC で元に戻る）。 */
const toFullWidth = (text: string): string =>
  text.replaceAll(/[!-~]/gu, (char) =>
    String.fromCodePoint((char.codePointAt(0) ?? 0) + 0xfe_e0)
  );

beforeEach(async () => {
  await resetTestDb();
  await testDb.insert(users).values([
    { email: "owner@example.com", id: owner, name: "Owner" },
    { email: "stranger@example.com", id: stranger, name: "Stranger" },
  ]);
});

// DB への往復を伴うプロパティテストは反復回数を絞る（既定の100回は CI では制限時間を超える）。
// 純粋なプロパティテストは domain 側で既定回数のまま回す。
const dbPropParams = { numRuns: 20 };

describe("createTag", () => {
  test("同じ名前のタグは増やさず、既存を返す", async () => {
    const first = await createTag(testDb, owner, "ソダシ", "horse");
    const second = await createTag(testDb, owner, "ソダシ", "horse");

    expect(second.id).toBe(first.id);
    await expect(testDb.select().from(tags)).resolves.toHaveLength(1);
  });

  test.prop([anyName], dbPropParams)(
    "同じ名前を何度作ってもタグを増やさず、同じタグを返す",
    async (name) => {
      // Arrange
      const first = await createTag(testDb, owner, name, "theme");

      // Act
      const second = await createTag(testDb, owner, name, "horse");

      // Assert
      expect(second.id).toBe(first.id);
      await expect(
        testDb
          .select()
          .from(tags)
          .where(
            and(
              eq(tags.userId, owner),
              eq(tags.normalizedName, normalizeTagName(name))
            )
          )
      ).resolves.toHaveLength(1);
    }
  );

  test.prop([anyName], dbPropParams)(
    "前後の空白・連続空白・大文字小文字・互換等価な表記揺れが違っても同じタグに集まる（要件 §4.2）",
    async (name) => {
      // Arrange
      const display = tagDisplayName(name);

      const variants = [
        ` ${display} `,
        // 空白の連続・大文字小文字・Unicode の正規化形・互換等価な形をそれぞれ崩す。
        display.replaceAll(/ +/gu, "  "),
        display.toUpperCase(),
        display.toLowerCase(),
        display.normalize("NFD"),
        display.normalize("NFKC"),
        toFullWidth(display),
      ];

      // Act
      const results = await Promise.all(
        variants.map(
          async (variant) => await createTag(testDb, owner, variant, "theme")
        )
      );

      // Assert
      expect(new Set(results.map((tag) => tag.id)).size).toBe(1);
    }
  );

  test.prop([anyName, fc.constantFrom(...tagKinds)], dbPropParams)(
    "返るタグの名前は表示形になっている",
    async (name, kind) => {
      // Act
      const created = await createTag(testDb, owner, name, kind);

      // Assert
      expect(created.name).toBe(tagDisplayName(name));
      expect(created.kind).toBe(kind);
    }
  );
});

describe("updateTag", () => {
  test("名前と種類を変えても id はそのままで、メモのタグ付けも残る", async () => {
    const tag = await createTag(testDb, owner, "ソダシ", "horse");
    const memo = memoId("01a175cd-b61e-7992-8d03-54303f56c654");
    await testDb
      .insert(memos)
      .values({ body: "本文", id: memo, userId: owner });
    await testDb.insert(memoTags).values({ memoId: memo, tagId: tag.id });

    const result = await updateTag(
      testDb,
      owner,
      tag.id,
      "白毛のソダシ",
      "theme"
    );

    expect(result).toStrictEqual({
      kind: "ok",
      tag: { id: tag.id, kind: "theme", name: "白毛のソダシ" },
    });
    await expect(
      testDb.select().from(memoTags).where(eq(memoTags.tagId, tag.id))
    ).resolves.toHaveLength(1);
    await expect(
      testDb
        .select({ normalizedName: tags.normalizedName })
        .from(tags)
        .where(eq(tags.id, tag.id))
    ).resolves.toStrictEqual([
      { normalizedName: normalizeTagName("白毛のソダシ") },
    ]);
  });

  test("正規化形だけが同じ表示形の変更（全角・大文字）は conflict にしない", async () => {
    const tag = await createTag(testDb, owner, "sodashi", "horse");

    const result = await updateTag(
      testDb,
      owner,
      tag.id,
      "ＳＯＤＡＳＨＩ",
      "horse"
    );

    expect(result).toMatchObject({
      kind: "ok",
      tag: { name: "ＳＯＤＡＳＨＩ" },
    });
  });

  test("別のタグと正規化形が重なる名前には変えず、もとのタグも残る", async () => {
    const first = await createTag(testDb, owner, "ソダシ", "horse");
    const second = await createTag(testDb, owner, "展開", "theme");

    const result = await updateTag(testDb, owner, second.id, "ソダシ", "theme");

    expect(result).toStrictEqual({ kind: "name-conflict" });
    await expect(testDb.select().from(tags)).resolves.toHaveLength(2);
    await expect(
      testDb
        .select({ name: tags.name })
        .from(tags)
        .where(eq(tags.id, second.id))
    ).resolves.toStrictEqual([{ name: "展開" }]);
    expect(first.id).not.toBe(second.id);
  });

  test("他人のタグは編集できず、存在しないタグも not-found", async () => {
    const foreign = await createTag(testDb, stranger, "他人の馬", "horse");

    await expect(
      updateTag(testDb, owner, foreign.id, "盗まれた名前", "horse")
    ).resolves.toStrictEqual({ kind: "not-found" });
    await expect(
      updateTag(testDb, owner, firstMissingTagId, "無いタグ", "theme")
    ).resolves.toStrictEqual({ kind: "not-found" });
    await expect(
      testDb
        .select({ name: tags.name })
        .from(tags)
        .where(eq(tags.id, foreign.id))
    ).resolves.toStrictEqual([{ name: "他人の馬" }]);
  });

  test("確認と更新の間に正規化形が重なるタグができたら name-conflict", async () => {
    const tag = await createTag(testDb, owner, "ソダシ", "horse");

    await testDb.$client.execute(`
      create trigger test_tag_conflict before update on tags
      begin
        insert into tags (user_id, kind, name, normalized_name)
        values (new.user_id, new.kind, new.name, new.normalized_name);
      end
    `);

    try {
      await expect(
        updateTag(testDb, owner, tag.id, "展開", "theme")
      ).resolves.toStrictEqual({ kind: "name-conflict" });
    } finally {
      await testDb.$client.execute("drop trigger if exists test_tag_conflict");
    }
  });

  test("一意制約以外の DB エラーはそのまま投げる", async () => {
    const tag = await createTag(testDb, owner, "ソダシ", "horse");

    await testDb.$client.execute(`
      create trigger test_tag_failure before update on tags
      begin
        select raise(abort, 'boom');
      end
    `);

    try {
      await expect(
        updateTag(testDb, owner, tag.id, "展開", "theme")
      ).rejects.toThrow("Failed query");
    } finally {
      await testDb.$client.execute("drop trigger if exists test_tag_failure");
    }
  });
});

// 存在しないタグの id。
const firstMissingTagId = tagId(999_999);

describe("deleteTag", () => {
  test("タグとタグ付けだけを消し、メモ自体は残る", async () => {
    const tag = await createTag(testDb, owner, "ソダシ", "horse");
    const memo = memoId("01a175cd-b61e-7992-8d03-54303f56c654");
    await testDb
      .insert(memos)
      .values({ body: "本文", id: memo, userId: owner });
    await testDb.insert(memoTags).values({ memoId: memo, tagId: tag.id });

    await expect(deleteTag(testDb, owner, tag.id)).resolves.toBe(true);

    await expect(testDb.select().from(tags)).resolves.toHaveLength(0);
    await expect(testDb.select().from(memoTags)).resolves.toHaveLength(0);
    await expect(
      testDb.select({ body: memos.body }).from(memos).where(eq(memos.id, memo))
    ).resolves.toStrictEqual([{ body: "本文" }]);
  });

  test("削除した名前はそのまま作り直せる", async () => {
    const tag = await createTag(testDb, owner, "ソダシ", "horse");

    await deleteTag(testDb, owner, tag.id);
    const recreated = await createTag(testDb, owner, "ソダシ", "theme");

    expect(recreated).toMatchObject({ kind: "theme", name: "ソダシ" });
    await expect(testDb.select().from(tags)).resolves.toHaveLength(1);
  });

  test("他人のタグは削除できず、そのタグ付けも残る", async () => {
    const foreign = await createTag(testDb, stranger, "他人の馬", "horse");
    const memo = memoId("01a175cd-b61e-7992-8d03-54303f56c654");
    await testDb
      .insert(memos)
      .values({ body: "本文", id: memo, userId: owner });
    await testDb.insert(memoTags).values({ memoId: memo, tagId: foreign.id });

    await expect(deleteTag(testDb, owner, foreign.id)).resolves.toBe(false);

    await expect(testDb.select().from(tags)).resolves.toHaveLength(1);
    await expect(testDb.select().from(memoTags)).resolves.toHaveLength(1);
  });
});
