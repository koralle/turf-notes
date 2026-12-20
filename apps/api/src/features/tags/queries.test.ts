import { fc, test } from "@fast-check/vitest";
import { tags, users } from "@turf-notes/db/schema";
import {
  normalizeTagName,
  tagDisplayName,
  tagKinds,
  userId,
} from "@turf-notes/domain";
import { and, eq } from "drizzle-orm";
import { beforeEach, describe, expect } from "vite-plus/test";

import { resetTestDb, testDb } from "../../test-db";
import { createTag } from "./queries";

const owner = userId("user-owner");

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
  await testDb
    .insert(users)
    .values({ email: "owner@example.com", id: owner, name: "Owner" });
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
