import { fc, test } from "@fast-check/vitest";
import * as v from "valibot";
import { describe, expect, expectTypeOf } from "vite-plus/test";

import {
  extractHashtagNames,
  findMentionedTagNames,
  normalizeTagName,
  tagDisplayName,
  tagId,
  tagIdOf,
  tagIdSchema,
  tagKinds,
  tagNameSchema,
  tagSchema,
} from ".";
import type { TagId } from ".";

const accepted = (input: unknown) => v.safeParse(tagSchema, input).success;

/** 種類の定義（要件 §4.2）。実装から取ると、削除された種類も「定義済み」になる。 */
const KNOWN_TAG_KINDS = ["horse", "person", "theme"] as const;

const nameAccepted = (name: unknown) =>
  v.safeParse(tagNameSchema, name).success;

/**
 * 表示用の名前の独立オラクル。要件 §4.2 の文言を、実装関数を呼ばずにそのまま書いたもの。
 * 実装を期待値に使うと、正規化が壊れてもテストが一緒に緩んで通ってしまう。
 */
const displayNameFromSpec = (name: string): string =>
  name.normalize("NFC").trim().replaceAll(/\s+/gu, " ");

/** 検索・比較用の正規化名の独立オラクル（表示形を NFKC で畳んでから小文字化する）。 */
const normalizedFromSpec = (name: string): string =>
  displayNameFromSpec(name).normalize("NFKC").toLowerCase();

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
      expect(normalized).toBe(normalizedFromSpec(raw));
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
      const display = displayNameFromSpec(raw);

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

  test.each(KNOWN_TAG_KINDS)("定義された種類 %s のタグを受け付ける", (kind) => {
    expect(accepted({ ...tag, kind })).toBe(true);
  });

  // 一覧を SUT から取ると、削除された種類も受け付ける。定義はここで固定する。
  test("タグの種類は馬・人・主題の3種を定義している（要件 §4.2）", () => {
    expect(tagKinds).toStrictEqual(KNOWN_TAG_KINDS);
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

describe("extractHashtagNames", () => {
  test("行頭と空白の後の #名前 だけを取り出す", () => {
    expect(extractHashtagNames("#ソダシ\n展開 #イクイノックス")).toStrictEqual([
      "ソダシ",
      "イクイノックス",
    ]);
  });

  test("見出し（# の後に空白）とURLの断片はタグにしない", () => {
    expect(
      extractHashtagNames("# 見出し\nhttps://example.com/page#frag 本文")
    ).toStrictEqual([]);
  });

  test("句読点の直後の #名前 も取り出す（日本語で空白を入れない書き方）", () => {
    expect(extractHashtagNames("恵まれた。#ソダシは速かった")).toStrictEqual([
      "ソダシは速かった",
    ]);
    expect(extractHashtagNames("恵まれた。#ソダシ も速かった")).toStrictEqual([
      "ソダシ",
    ]);
  });

  test("句読点で名前を終え、正規化して重複を取り除く", () => {
    expect(
      extractHashtagNames("#ソダシ、速かった。#ｿﾀﾞｼ も #ソダシ。")
    ).toStrictEqual(["ソダシ"]);
  });

  test("32文字を超える名前は取り出さない", () => {
    expect(extractHashtagNames(`#${"あ".repeat(33)}`)).toStrictEqual([]);
    expect(extractHashtagNames(`#${"あ".repeat(32)}`)).toStrictEqual([
      "あ".repeat(32),
    ]);
  });
});

describe("findMentionedTagNames", () => {
  test("本文に出てくる名前だけを入力順に返す", () => {
    expect(
      findMentionedTagNames("武豊の騎乗と展開", ["ソダシ", "展開", "武豊"])
    ).toStrictEqual(["展開", "武豊"]);
  });

  test("全角半角と大文字小文字の揺れでも一致させる", () => {
    expect(findMentionedTagNames("ｿﾀﾞｼと Ｇ１", ["ソダシ", "G1"])).toStrictEqual(
      ["ソダシ", "G1"]
    );
  });

  test("空の名前は常時一致させない", () => {
    expect(findMentionedTagNames("本文", ["", "  "])).toStrictEqual([]);
  });
});
