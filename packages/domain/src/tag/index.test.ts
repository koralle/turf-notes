import { fc, test } from "@fast-check/vitest";
import * as v from "valibot";
import { describe, expect, expectTypeOf } from "vitest";

import {
  normalizeTagName,
  tagDisplayName,
  tagId,
  tagIdOf,
  tagIdSchema,
  tagNameSchema,
  tagSchema,
} from ".";
import type { TagId } from ".";

const accepted = (input: unknown) => v.safeParse(tagSchema, input).success;

const nameAccepted = (name: unknown) =>
  v.safeParse(tagNameSchema, name).success;

describe("tagIdSchema / tagId", () => {
  test("正の整数のみ TagId として受け付ける", () => {
    expect(v.safeParse(tagIdSchema, 1).success).toBe(true);
    expect(v.safeParse(tagIdSchema, 0).success).toBe(false);
    expect(v.safeParse(tagIdSchema, 1.5).success).toBe(false);
    expect(v.safeParse(tagIdSchema, "1").success).toBe(false);
  });

  test("正の整数でない値からは TagId を作成できない", () => {
    expect(() => tagId(0)).toThrow();
    expect(tagId(12)).toBe(12);
  });

  test("TagId は通常の number 型と区別される", () => {
    const plain = Number("12");
    // @ts-expect-error brand されていない number は TagId として扱えない
    const branded: TagId = plain;
    expect(tagId(branded)).toBe(12);
  });
});

describe("tagIdOf", () => {
  test("正の整数を表す文字列を TagId に変換できる", () => {
    expect(tagIdOf("12")).toBe(12);
  });

  test("正の整数として解釈できない文字列は null を返す", () => {
    expect(tagIdOf("abc")).toBeNull();
    expect(tagIdOf("")).toBeNull();
    expect(tagIdOf("0")).toBeNull();
    expect(tagIdOf("-1")).toBeNull();
    expect(tagIdOf("1.5")).toBeNull();
  });
});

describe("タグ名の正規化", () => {
  test("表示用の名前は NFC 正規化し、前後の空白を削除して連続する空白を1つにまとめる", () => {
    expect(tagDisplayName("  Soda   Shi ")).toBe("Soda Shi");
    expect(tagDisplayName("ソタ\u3099シ")).toBe("ソダシ");
  });

  test("カタカナはそのまま保持する", () => {
    expect(tagDisplayName(" ソダシ ")).toBe("ソダシ");
  });

  test("検索・比較用の正規化名は表示用の名前を小文字化する", () => {
    expect(normalizeTagName("  Soda   Shi ")).toBe("soda shi");
    expect(normalizeTagName(" ソダシ ")).toBe("ソダシ");
    expect(normalizeTagName(tagDisplayName("  Soda  Shi "))).toBe("soda shi");
  });

  test("全角・半角と丸数字は互換等価として畳まる（要件 §4.2）", () => {
    expect(normalizeTagName("ＳＯＤＡ　ＳＨＩ")).toBe("soda shi");
    expect(normalizeTagName("ｶﾀｶﾅ")).toBe("カタカナ");
    expect(normalizeTagName("①ソダシ")).toBe(normalizeTagName("1ソダシ"));
  });

  test.prop([fc.string()])(
    "表示用の名前は NFC 正規化済みで前後の空白を持たず、再適用しても変わらない",
    (raw) => {
      // Act
      const display = tagDisplayName(raw);

      // Assert
      expect(tagDisplayName(display)).toBe(display);
      expect(display).toBe(display.normalize("NFC"));
      expect(display).toBe(display.trim());
    }
  );

  test.prop([fc.string()])(
    "検索・比較用の正規化名は、表示用の名前を NFKC で畳んで小文字化した結果と一致する",
    (raw) => {
      // Act
      const normalized = normalizeTagName(raw);

      // Assert
      expect(normalized).toBe(
        tagDisplayName(raw).normalize("NFKC").toLowerCase()
      );
    }
  );

  test.prop([fc.string()])(
    "互換等価な表記揺れは常に同じ正規化名になり、再適用しても変わらない",
    (raw) => {
      // Arrange
      const compatible = raw.normalize("NFKC");

      // Act
      const normalized = normalizeTagName(raw);

      // Assert
      expect(normalizeTagName(compatible)).toBe(normalized);
      expect(normalizeTagName(normalized)).toBe(normalized);
    }
  );
});

describe("tagNameSchema", () => {
  test("パース結果が表示用の名前に正規化される", () => {
    expect(v.parse(tagNameSchema, "  天皇賞（秋）  ")).toBe("天皇賞（秋）");
  });

  test("空文字または空白のみの場合はエラーになる", () => {
    expect(nameAccepted("   ")).toBe(false);
    expect(nameAccepted("")).toBe(false);
  });

  test("32文字まで受け付け、33文字以上はエラーになる", () => {
    expect(nameAccepted("あ".repeat(32))).toBe(true);
    expect(nameAccepted("あ".repeat(33))).toBe(false);
    // 正規化して32文字に収まるなら通す
    expect(nameAccepted(` ${"あ".repeat(32)}  `)).toBe(true);
  });

  test("文字列以外の値はエラーになる", () => {
    expect(nameAccepted(1)).toBe(false);
  });

  test.prop([fc.string()])(
    "文字数は正規化後の表示用の名前で判定し、1〜32文字の範囲のみ受け付ける",
    (raw) => {
      // Arrange
      const display = tagDisplayName(raw);

      // Act
      const acceptedName = nameAccepted(raw);

      // Assert
      expect(acceptedName).toBe(display.length >= 1 && display.length <= 32);
    }
  );
});

describe("tagSchema", () => {
  const tag = { id: tagId(12), kind: "horse", name: "ソダシ" } as const;

  test("id・名前・種類が揃っていればパースできる", () => {
    expect(v.parse(tagSchema, tag)).toStrictEqual(tag);
  });

  test("名前は表示用の名前に正規化される", () => {
    expect(v.parse(tagSchema, { ...tag, name: " ソダシ " }).name).toBe(
      "ソダシ"
    );
  });

  test("定義外の種類はエラーになる", () => {
    expect(accepted({ ...tag, kind: "venue" })).toBe(false);
  });

  test("id が有効な TagId でない場合はエラーになる", () => {
    expect(accepted({ ...tag, id: 0 })).toBe(false);
  });

  test("パース結果のプロパティは型レベルで readonly になる", () => {
    const parsed = v.parse(tagSchema, { ...tag, name: " ソダシ " });
    expectTypeOf(parsed.id).toEqualTypeOf<TagId>();
    expectTypeOf(parsed.kind).toEqualTypeOf<"horse" | "person" | "theme">();
    // @ts-expect-error readonly なので書き換えられない
    parsed.kind = "theme";
  });
});
