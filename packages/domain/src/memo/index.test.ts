import { fc, test } from "@fast-check/vitest";
import * as v from "valibot";
import { describe, expect, expectTypeOf } from "vite-plus/test";

import {
  excerptOf,
  headingOf,
  memoId,
  memoIdOf,
  memoIdSchema,
  memoSchema,
} from ".";
import type { MemoId } from ".";
import { tagId } from "../tag";
import type { TagId } from "../tag";

const id = "0192f0aa-0000-7000-8000-000000000000";
const otherMemoId = "0192f0aa-0000-7000-8000-000000000001";

const memo = { body: "道中で力みが出た。", id, version: 0 };

const accepted = (input: unknown) => v.safeParse(memoSchema, input).success;

const linkIds = (n: number) =>
  Array.from(
    { length: n },
    (_, i) => `0192f0aa-0000-7000-8000-${String(i + 1).padStart(12, "0")}`
  );

// 空白以外の文字で終わるので、trim しても空にならない文字列。
const nonBlank = fc
  .tuple(fc.string(), fc.constantFrom("あ", "a"))
  .map(([prefix, tail]) => prefix + tail);

// 空白だけでできた文字列。
const blank = fc
  .array(fc.constantFrom(" ", "\t", "\n", "\u3000"))
  .map((chars) => chars.join(""));

describe("memoIdSchema / memoId", () => {
  test("UUID 形式の文字列のみ MemoId として受け付ける", () => {
    expect(v.safeParse(memoIdSchema, id).success).toBe(true);
    expect(v.safeParse(memoIdSchema, "memo-1").success).toBe(false);
  });

  test("UUID 形式でない文字列からは MemoId を作成できない", () => {
    expect(() => memoId("memo-1")).toThrow();
    expect(memoId(id)).toBe(id);
  });

  test("MemoId は通常の string 型と区別される", () => {
    const plain: string = id;
    // @ts-expect-error brand されていない string は MemoId として扱えない
    const branded: MemoId = plain;
    expect(memoId(branded)).toBe(id);
  });
});

describe("memoIdOf", () => {
  test("有効な UUID 文字列を MemoId に変換できる", () => {
    expect(memoIdOf(id)).toBe(id);
  });

  test("UUID 形式でない文字列は null を返す", () => {
    expect(memoIdOf("memo-1")).toBeNull();
    expect(memoIdOf("")).toBeNull();
  });
});

describe("memoSchema", () => {
  test("タイトルやタグがなくても必須項目だけでパースできる", () => {
    expect(v.parse(memoSchema, memo)).toStrictEqual(memo);
  });

  test("本文が未指定または空文字の場合はエラーになる（FR-M1）", () => {
    expect(accepted({ id })).toBe(false);
    expect(accepted({ ...memo, body: "" })).toBe(false);
  });

  test.prop([fc.string({ minLength: 1 })])(
    "本文が1文字以上あれば、タイトルもタグもなくても常にメモとして通る（FR-M1）",
    (body) => {
      // Arrange
      const write = { body, id, version: 0 };

      // Act
      const acceptedWrite = accepted(write);

      // Assert
      expect(acceptedWrite).toBe(true);
    }
  );

  test("タイトルは任意で、null も受け付ける", () => {
    expect(v.parse(memoSchema, { ...memo, title: null })).toStrictEqual({
      ...memo,
      title: null,
    });
    expect(
      v.parse(memoSchema, { ...memo, title: "天皇賞（秋）" })
    ).toStrictEqual({
      ...memo,
      title: "天皇賞（秋）",
    });
  });

  test("タイトルは200文字まで受け付け、201文字以上はエラーになる", () => {
    expect(accepted({ ...memo, title: "あ".repeat(200) })).toBe(true);
    expect(accepted({ ...memo, title: "あ".repeat(201) })).toBe(false);
  });

  test("参照は50件まで、タグは20件まで受け付ける", () => {
    expect(accepted({ ...memo, linkIds: linkIds(50) })).toBe(true);
    expect(accepted({ ...memo, linkIds: linkIds(51) })).toBe(false);
    expect(
      accepted({
        ...memo,
        tagIds: Array.from({ length: 20 }, (_, i) => tagId(i + 1)),
      })
    ).toBe(true);
    expect(
      accepted({
        ...memo,
        tagIds: Array.from({ length: 21 }, (_, i) => tagId(i + 1)),
      })
    ).toBe(false);
  });

  test("パース結果のプロパティは型レベルで readonly になる", () => {
    const parsed = v.parse(memoSchema, {
      ...memo,
      tagIds: [tagId(1), tagId(2)],
    });

    expectTypeOf(parsed.body).toEqualTypeOf<string>();
    expectTypeOf(parsed.tagIds).toEqualTypeOf<readonly TagId[] | undefined>();
    // @ts-expect-error readonly なので書き換えられない
    parsed.body = "書き換え";
  });
});

describe("headingOf", () => {
  test("タイトルがあれば前後の空白を除いて見出しに使う", () => {
    expect(headingOf("  天皇賞(秋)  ", "本文")).toBe("天皇賞(秋)");
  });

  test("タイトルがなければ本文の最初の空でない行を見出しに使う", () => {
    expect(headingOf(null, "\n\n  ソダシは道中で力みが出た。\n二行目")).toBe(
      "ソダシは道中で力みが出た。"
    );
  });

  test("タイトルが空白のみの場合は本文の1行目を見出しに使う", () => {
    expect(headingOf("   ", "本文の一行目")).toBe("本文の一行目");
  });

  test("空白だけの行は読み飛ばして、空白以外を含む行を見出しに使う", () => {
    expect(headingOf(null, "   \nソダシは道中で力みが出た。")).toBe(
      "ソダシは道中で力みが出た。"
    );
  });

  test("空白以外を含む行が1つもない場合は空文字を返す", () => {
    expect(headingOf(null, " \n\t")).toBe("");
  });

  test.prop([nonBlank, fc.string()])(
    "タイトルが空白以外を含めば常に前後の空白を除いたタイトルを見出しに使う",
    (title, body) => {
      // Arrange
      const padded = ` ${title}\t`;

      // Act
      const heading = headingOf(padded, body);

      // Assert
      expect(heading).toBe(title.trim());
    }
  );

  test.prop([blank, fc.string()])(
    "タイトルが空白のみの場合は常に本文から見出しを生成する",
    (title, body) => {
      // Arrange
      const expected = headingOf(null, body);

      // Act
      const heading = headingOf(title, body);

      // Assert
      expect(heading).toBe(expected);
    }
  );

  test.prop([fc.string({ minLength: 160 })])(
    "本文から見出しを生成するときは改行を含めず80文字以内を返す",
    (body) => {
      // Act
      const heading = headingOf(null, body);

      // Assert
      expect(heading).not.toContain("\n");
      expect(heading.length).toBeLessThanOrEqual(80);
    }
  );
});

describe("excerptOf", () => {
  test("改行をスペースに置換し、先頭120文字までを返す", () => {
    expect(excerptOf("1行目\n2行目")).toBe("1行目 2行目");
    expect(excerptOf("あ".repeat(200))).toHaveLength(120);
  });

  test("連続する空白は1つのスペースに畳む", () => {
    expect(excerptOf("1行目\n\n2行目")).toBe("1行目 2行目");
    expect(excerptOf("ソダシ  と  ソダシ")).toBe("ソダシ と ソダシ");
  });

  test("Markdown のエスケープを文字へ戻す", () => {
    expect(excerptOf("1周目は内枠有利。\\*\\*先行\\*\\*を意識したい。")).toBe(
      "1周目は内枠有利。**先行**を意識したい。"
    );
    expect(excerptOf("\\# 見出し \\- 箇条書き")).toBe("# 見出し - 箇条書き");
    expect(excerptOf("C:\\\\path")).toBe("C:\\path");
  });

  test("タイトルが無いときの見出しも Markdown のエスケープを戻す", () => {
    expect(headingOf(null, "\\*\\*太字\\*\\*の一行目")).toBe(
      "**太字**の一行目"
    );
  });

  test("コードスパンとコードフェンス内のバックスラッシュは残す", () => {
    expect(excerptOf("正規表現 `\\.` を使う")).toBe("正規表現 `\\.` を使う");
    expect(headingOf(null, "正規表現 `\\.` を使う")).toBe(
      "正規表現 `\\.` を使う"
    );
    expect(excerptOf("```\ncode \\* here\n```\n外の \\* は戻す")).toBe(
      "``` code \\* here ``` 外の * は戻す"
    );
    expect(excerptOf("記号 \\` と `\\.` を使う")).toBe(
      "記号 ` と `\\.` を使う"
    );
  });

  test("長大なバッククォート列でも 120 文字以内に切り出す", () => {
    expect(excerptOf("`".repeat(4000))).toBe("`".repeat(120));
    expect(headingOf(null, "`".repeat(4000))).toBe("`".repeat(80));
  });

  test.prop([fc.string()])("改行を含めず120文字以内に収まる", (body) => {
    // Act
    const excerpt = excerptOf(body);

    // Assert
    expect(excerpt).not.toContain("\n");
    expect(excerpt.length).toBeLessThanOrEqual(120);
  });

  test.prop([fc.string()])("本文の前後の空白は抜粋に影響しない", (body) => {
    // Arrange
    const padded = ` \n${body}\t `;

    // Act
    const excerpt = excerptOf(padded);

    // Assert
    expect(excerpt).toBe(excerptOf(body));
  });
});

describe("Memo の不変条件", () => {
  test("同じタグが重複している場合はエラーになる", () => {
    expect(accepted({ ...memo, tagIds: [tagId(1), tagId(2)] })).toBe(true);
    expect(accepted({ ...memo, tagIds: [tagId(1), tagId(1)] })).toBe(false);
  });

  test("同じメモを重複して参照している場合はエラーになる", () => {
    expect(accepted({ ...memo, linkIds: [otherMemoId] })).toBe(true);
    expect(accepted({ ...memo, linkIds: [otherMemoId, otherMemoId] })).toBe(
      false
    );
  });

  test("自分自身を参照している場合はエラーになる", () => {
    expect(accepted({ ...memo, linkIds: [id] })).toBe(false);
  });

  test.prop([fc.uuid(), fc.nat(), fc.string({ minLength: 1 })])(
    "自分自身を参照するメモは常にエラーになる",
    (rawId, version, body) => {
      // Arrange
      const self = { body, id: rawId, linkIds: [rawId], version };

      // Act
      const acceptedSelf = accepted(self);

      // Assert
      expect(acceptedSelf).toBe(false);
    }
  );
});
