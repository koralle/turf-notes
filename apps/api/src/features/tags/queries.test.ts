import { fc, test } from "@fast-check/vitest";
import { tags, users } from "@turf-notes/db/schema";
import {
  normalizeTagName,
  tagDisplayName,
  tagKinds,
  userId,
} from "@turf-notes/domain";
import { and, eq } from "drizzle-orm";
import { beforeEach, describe, expect } from "vitest";

import { resetTestDb, testDb } from "../../test-db";
import { createTag } from "./queries";

const owner = userId("user-owner");

// 大文字小文字の違いと、半角・全角の空白が混ざる文字で名前を作る。
// 末尾に A を足すので、正規化しても空にはならない。
const nameChars = "ソダシabAB \u3000".split("");

const anyName = fc
  .array(fc.constantFrom(...nameChars))
  .map((chars) => `${chars.join("")}A`);

beforeEach(async () => {
  await resetTestDb();
  await testDb
    .insert(users)
    .values({ email: "owner@example.com", id: owner, name: "Owner" });
});

describe("createTag", () => {
  test("同じ名前のタグは増やさず、既存を返す", async () => {
    const first = await createTag(testDb, owner, "ソダシ", "horse");
    const second = await createTag(testDb, owner, "ソダシ", "horse");

    expect(second.id).toBe(first.id);
    await expect(testDb.select().from(tags)).resolves.toHaveLength(1);
  });

  test.prop([anyName])(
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

  test.prop([anyName])(
    "前後の空白・連続空白・大文字小文字・Unicode 正規化形が違っても同じタグに集まる",
    async (name) => {
      // Arrange
      const display = tagDisplayName(name);

      const variants = [
        ` ${display} `,
        // 空白の連続と、大文字小文字と、Unicode の正規化形をそれぞれ崩す。
        display.replaceAll(/ +/gu, "  "),
        display.toUpperCase(),
        display.toLowerCase(),
        display.normalize("NFD"),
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

  test.prop([anyName, fc.constantFrom(...tagKinds)])(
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
