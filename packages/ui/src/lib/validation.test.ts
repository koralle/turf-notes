import { memoId, tagId } from "@turf-notes/domain";
import { describe, expect, test } from "vite-plus/test";

import type { MemoDraft } from "./draft";
import { initialDraft } from "./draft";
import type { FocusTarget, MemoDraftErrors } from "./validation";
import {
  linkLimitMessage,
  raceIncompleteMessage,
  resolveFocusTarget,
  tagLimitMessage,
  tagNameError,
  tagNameMessage,
  validateMemoDraft,
} from "./validation";

const draftOf = (overrides: Partial<MemoDraft> = {}): MemoDraft => ({
  ...initialDraft(),
  body: "道中で力みが出た。",
  ...overrides,
});

const tagIdList = (n: number) =>
  Array.from({ length: n }, (_, index) => tagId(index + 1));

const linkIds = (n: number) =>
  Array.from({ length: n }, (_, index) =>
    memoId(`0192f0aa-0000-7000-8000-${String(index + 1).padStart(12, "0")}`)
  );

const manyLinks = (n: number) =>
  linkIds(n).map((id) => ({ heading: "メモ", id }));

const linker = () => memoId("01a175cd-b66d-7d8c-ab56-99e9e46cfefc");

const errorsOf = (overrides: Partial<MemoDraft> = {}): MemoDraftErrors => {
  const result = validateMemoDraft(draftOf(overrides));

  return result.ok ? {} : result.errors;
};

const payloadOf = (overrides: Partial<MemoDraft> = {}) => {
  const result = validateMemoDraft(draftOf(overrides));

  if (!result.ok) {
    throw new Error(`保存できない下書き: ${JSON.stringify(result.errors)}`);
  }

  return result.payload;
};

const race = { raceDate: "2026-11-02", raceNumber: "11", venue: "東京" };

describe("タイトル", () => {
  test("空なら null、前後の空白は落とす", () => {
    expect(payloadOf({ title: "   " }).title).toBeNull();
    expect(payloadOf({ title: "  天皇賞（秋）  " }).title).toBe("天皇賞（秋）");
  });

  test("trim 後 200 文字まで", () => {
    expect(errorsOf({ title: "あ".repeat(200) })).toStrictEqual({});
    expect(errorsOf({ title: "あ".repeat(201) })).toStrictEqual({
      title: "タイトルは200文字までです",
    });
    // 前後の空白は数えない
    expect(errorsOf({ title: ` ${"あ".repeat(200)} ` })).toStrictEqual({});
  });
});

describe("本文", () => {
  test("空・空白のみは保存できない（FR-M1）", () => {
    expect(errorsOf({ body: "" })).toStrictEqual({
      body: "本文を入力してください",
    });
    expect(errorsOf({ body: " \n\t " })).toStrictEqual({
      body: "本文を入力してください",
    });
  });

  test("送る値は trim しない", () => {
    expect(payloadOf({ body: "  一行目  \n" }).body).toBe("  一行目  \n");
  });

  test("65,536 文字まで", () => {
    expect(errorsOf({ body: "あ".repeat(65_536) })).toStrictEqual({});
    expect(errorsOf({ body: "あ".repeat(65_537) })).toStrictEqual({
      body: "本文は65,536文字までです",
    });
  });
});

describe("レースの4項目", () => {
  test("4項目とも空ならレースは null", () => {
    expect(errorsOf()).toStrictEqual({});
    expect(payloadOf({ raceName: "   " }).race).toBeNull();
  });

  test("3つ組がそろえばレースにする", () => {
    expect(payloadOf(race).race).toStrictEqual({
      date: "2026-11-02",
      number: 11,
      venue: "東京",
    });
    expect(
      payloadOf({ ...race, raceName: " 天皇賞（秋） " }).race
    ).toStrictEqual({
      date: "2026-11-02",
      name: "天皇賞（秋）",
      number: 11,
      venue: "東京",
    });
  });

  test.each([
    ["開催日だけ", { raceDate: "2026-11-02" }],
    ["競馬場と番号だけ", { raceNumber: "11", venue: "東京" }],
    ["番号が欠ける", { raceDate: "2026-11-02", venue: "東京" }],
    // レース名だけ入っている状態も、黙って消さずに止める
    ["レース名だけ", { raceName: "天皇賞（秋）" }],
  ])("%s なら3つ組欠けで止める", (_label, overrides) => {
    expect(errorsOf(overrides)).toStrictEqual({ race: raceIncompleteMessage });
  });

  test.each(["2026-02-30", "2026-02-29", "1899-12-31", "2101-01-01", ""])(
    "開催日 %s は実在日エラー（空は3つ組欠け）",
    (raceDate) => {
      const errors = errorsOf({ ...race, raceDate });

      expect(errors.raceDate ?? errors.race).toBeDefined();
      expect(errors.raceDate ?? raceIncompleteMessage).toContain("開催日");
    }
  );

  test("うるう日と範囲の端は通す", () => {
    expect(errorsOf({ ...race, raceDate: "2024-02-29" })).toStrictEqual({});
    expect(errorsOf({ ...race, raceDate: "1900-01-01" })).toStrictEqual({});
    expect(errorsOf({ ...race, raceDate: "2100-12-31" })).toStrictEqual({});
  });

  test("レース名は trim 後 64 文字まで", () => {
    expect(errorsOf({ ...race, raceName: "あ".repeat(64) })).toStrictEqual({});
    expect(errorsOf({ ...race, raceName: "あ".repeat(65) })).toStrictEqual({
      raceName: "レース名は64文字までです",
    });
  });

  test("3つ組が欠けているときはレース名の長さより欠けを先に出す", () => {
    expect(errorsOf({ raceName: "あ".repeat(65) })).toStrictEqual({
      race: raceIncompleteMessage,
    });
  });
});

describe("追加するタグ名", () => {
  test("正規化して 1〜32 文字なら通す", () => {
    expect(tagNameError("ソダシ")).toBeNull();
    expect(tagNameError(` ${"あ".repeat(32)} `)).toBeNull();
  });

  test("33 文字と空白だけは弾く", () => {
    expect(tagNameError("あ".repeat(33))).toBe(tagNameMessage);
    expect(tagNameError("   ")).toBe(tagNameMessage);
  });
});

describe("タグと参照の上限", () => {
  test("文言に上限の値を出す", () => {
    expect(tagLimitMessage).toBe("タグは20個までです");
    expect(linkLimitMessage).toBe("参照は50件までです");
  });

  test("既存と下書きを合わせて 20 個まで", () => {
    expect(
      errorsOf({
        pendingTags: [
          { kind: "theme", name: "a" },
          { kind: "theme", name: "b" },
          { kind: "theme", name: "c" },
          { kind: "theme", name: "d" },
          { kind: "theme", name: "e" },
        ],
        tagIds: tagIdList(15),
      })
    ).toStrictEqual({});
    expect(errorsOf({ tagIds: tagIdList(21) })).toStrictEqual({
      tags: tagLimitMessage,
    });
  });

  test("参照は 50 件まで", () => {
    expect(errorsOf({ links: manyLinks(50) })).toStrictEqual({});
    expect(errorsOf({ links: manyLinks(51) })).toStrictEqual({
      links: linkLimitMessage,
    });
  });

  test("本文とタイトルの #名前 もタグとして数える", () => {
    // 既存 15 + 保留 4 で 19 個。本文の #名前 で 20 個ちょうど。
    const draft: Partial<MemoDraft> = {
      body: "本文 #お題",
      pendingTags: [
        { kind: "theme", name: "a" },
        { kind: "theme", name: "b" },
        { kind: "theme", name: "c" },
        { kind: "theme", name: "d" },
      ],
      tagIds: tagIdList(15),
    };

    expect(errorsOf(draft)).toStrictEqual({});
    // タイトルに 2 つ目の #名前 を足すと 21 個目。
    expect(errorsOf({ ...draft, title: "#もう一つ" })).toStrictEqual({
      tags: tagLimitMessage,
    });
  });

  test("保留タグと同じ名前の #名前 は 1 回だけ数える", () => {
    // 保留の お題 と本文の #お題 は保存後に同じタグになる。どちらも数えると 21 個。
    expect(
      errorsOf({
        body: "本文 #お題",
        pendingTags: [
          { kind: "theme", name: "お題" },
          { kind: "theme", name: "b" },
          { kind: "theme", name: "c" },
          { kind: "theme", name: "d" },
          { kind: "theme", name: "e" },
        ],
        tagIds: tagIdList(15),
      })
    ).toStrictEqual({});
  });
});

describe("保存する値", () => {
  test("タグ・参照は id だけを渡す", () => {
    const link = { heading: "三連複の金額", id: linker() };

    expect(payloadOf({ links: [link], tagIds: [tagId(3)] })).toStrictEqual({
      body: "道中で力みが出た。",
      linkIds: [link.id],
      race: null,
      tagIds: [tagId(3)],
      title: null,
    });
  });
});

const focusOf = (overrides: Partial<MemoDraft> = {}) =>
  resolveFocusTarget(errorsOf(overrides), draftOf(overrides));

describe("resolveFocusTarget", () => {
  test("エラーが無ければ null", () => {
    expect(focusOf()).toBeNull();
  });

  test("3つ組の欠けはいちばん先に空の欄へ（③→④→⑤）", () => {
    expect(focusOf({ raceNumber: "11", venue: "東京" })).toBe("raceDate");
    expect(focusOf({ raceDate: "2026-11-02", raceNumber: "11" })).toBe("venue");
    expect(focusOf({ raceDate: "2026-11-02", venue: "東京" })).toBe(
      "raceNumber"
    );
    expect(focusOf({ raceName: "天皇賞（秋）" })).toBe("raceDate");
  });

  test.each([
    ["タイトル", { title: "あ".repeat(201) }, "title"],
    ["本文（空）", { body: "" }, "body"],
    ["本文（長すぎ）", { body: "あ".repeat(65_537) }, "body"],
    ["開催日", { ...race, raceDate: "2026-02-30" }, "raceDate"],
    ["レース名", { ...race, raceName: "あ".repeat(65) }, "raceName"],
    ["タグの上限", { tagIds: tagIdList(21) }, "tagName"],
    ["参照の上限", { links: manyLinks(51) }, "refQuery"],
  ] satisfies [string, Partial<MemoDraft>, FocusTarget][])(
    "%s のエラーはその欄へ",
    (_label, overrides, target) => {
      expect(focusOf(overrides)).toBe(target);
    }
  );

  test("順番は タイトル → 本文 → レース → レース名 → タグ → 参照", () => {
    const draft = draftOf();

    expect(
      resolveFocusTarget(
        {
          body: "本文を入力してください",
          links: linkLimitMessage,
          race: raceIncompleteMessage,
          raceName: "レース名は64文字までです",
          tags: tagLimitMessage,
          title: "タイトルは200文字までです",
        },
        draft
      )
    ).toBe("title");
    expect(
      resolveFocusTarget(
        {
          body: "本文を入力してください",
          links: linkLimitMessage,
          race: raceIncompleteMessage,
        },
        draft
      )
    ).toBe("body");
    expect(
      resolveFocusTarget(
        { links: linkLimitMessage, race: raceIncompleteMessage },
        draft
      )
    ).toBe("raceDate");
    expect(
      resolveFocusTarget(
        { links: linkLimitMessage, raceName: "レース名は64文字までです" },
        draft
      )
    ).toBe("raceName");
  });

  test("タグのエラーは参照より先に直す", () => {
    expect(
      resolveFocusTarget(
        { links: linkLimitMessage, tags: tagLimitMessage },
        draftOf()
      )
    ).toBe("tagName");
  });

  test("参照だけが残っていれば検索欄へ", () => {
    expect(resolveFocusTarget({ links: linkLimitMessage }, draftOf())).toBe(
      "refQuery"
    );
  });
});
