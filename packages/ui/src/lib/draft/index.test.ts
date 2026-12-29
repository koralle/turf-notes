import type { MemoDetail, MemoRef } from "@turf-notes/api-contract/schemas";
import { memoId, raceOf, tagId } from "@turf-notes/domain";
import { describe, expect, test } from "vite-plus/test";

import {
  addLink,
  addPendingTagIfNew,
  addTagId,
  initialDraft,
  isDraftDirty,
  isPlainEnter,
  preventSubmitOnEnter,
  removeLink,
  removePendingTagAt,
  removeTagId,
} from ".";

const memo: MemoDetail = {
  backlinks: [],
  body: "道中で力みが出た。",
  createdAt: 0,
  updatedAt: 0,
  excerpt: "道中で力みが出た。",
  heading: "ソダシ",
  id: memoId("01a175cd-b61e-7992-8d03-54303f56c654"),
  linkCount: 1,
  links: [
    {
      heading: "三連複の金額",
      id: memoId("01a175cd-b66d-7d8c-ab56-99e9e46cfefc"),
    },
  ],
  race: raceOf({
    date: "2026-11-02",
    name: "天皇賞(秋)",
    number: 11,
    venue: "東京",
  }),
  tags: [
    { id: tagId(1), kind: "horse", name: "ソダシ" },
    { id: tagId(3), kind: "theme", name: "展開" },
  ],
  title: "ソダシは道中で力みが出た",
  version: 1,
};

const otherLink: MemoRef = {
  heading: "別のメモ",
  id: memoId("01a175cd-b66d-7d8c-ab56-99e9e46cfeff"),
};

describe("initialDraft", () => {
  test("新規なら全項目が空で、レースも無い", () => {
    expect(initialDraft()).toStrictEqual({
      body: "",
      links: [],
      pendingTags: [],
      raceDate: "",
      raceName: "",
      raceNumber: "",
      tagIds: [],
      title: "",
      venue: "",
    });
  });

  test("編集なら保存済みの内容を文字列にして持つ", () => {
    const draft = initialDraft(memo);

    expect(draft.title).toBe("ソダシは道中で力みが出た");
    expect(draft.body).toBe("道中で力みが出た。");
    // レース番号は入力欄に合わせて文字列で持つ
    expect(draft.raceNumber).toBe("11");
    expect(draft.raceName).toBe("天皇賞(秋)");
  });

  test("レースの3つ組・タグ・参照も保存済みの内容から作る", () => {
    const draft = initialDraft(memo);

    expect(draft.venue).toBe("東京");
    expect(draft.raceDate).toBe("2026-11-02");
    expect(draft.tagIds).toStrictEqual([tagId(1), tagId(3)]);
    expect(draft.links).toStrictEqual(memo.links);
  });

  test("レースの無いメモではレース欄が空", () => {
    const draft = initialDraft({ ...memo, race: null, title: null });

    expect(draft).toMatchObject({
      raceDate: "",
      raceName: "",
      raceNumber: "",
      venue: "",
    });
    expect(draft.title).toBe("");
  });
});

describe("isDraftDirty", () => {
  const initial = initialDraft(memo);

  test("触っていなければ false", () => {
    expect(isDraftDirty(initialDraft(memo), initial)).toBe(false);
  });

  test("本文を変えたら true、元に戻せば false", () => {
    const edited = { ...initial, body: "追記" };

    expect(isDraftDirty(edited, initial)).toBe(true);
    expect(isDraftDirty({ ...edited, body: initial.body }, initial)).toBe(
      false
    );
  });

  test("タグ・参照・下書きタグの増減も変更として見る", () => {
    expect(isDraftDirty({ ...initial, tagIds: [] }, initial)).toBe(true);
    expect(isDraftDirty({ ...initial, links: [] }, initial)).toBe(true);
    expect(
      isDraftDirty(
        { ...initial, pendingTags: [{ kind: "theme", name: "展開" }] },
        initial
      )
    ).toBe(true);
  });
});

describe("タグの更新", () => {
  test("同じタグは二度持たない", () => {
    expect(addTagId([tagId(1)], tagId(1))).toStrictEqual([tagId(1)]);
    expect(addTagId([tagId(1)], tagId(2))).toStrictEqual([tagId(1), tagId(2)]);
  });

  test("外すと残りだけになる", () => {
    expect(removeTagId([tagId(1), tagId(2)], tagId(1))).toStrictEqual([
      tagId(2),
    ]);
    expect(removeTagId([tagId(1)], tagId(9))).toStrictEqual([tagId(1)]);
  });

  test("下書きタグは正規化形が同じなら積まない", () => {
    const pending = [{ kind: "horse", name: "Soda Shi" }] as const;

    const added = addPendingTagIfNew([...pending], {
      kind: "theme",
      name: "  soda   shi ",
    });

    expect(added).toHaveLength(1);
    expect(
      addPendingTagIfNew([...pending], { kind: "theme", name: "ソダシ" })
    ).toHaveLength(2);
  });

  test("下書きタグは位置を指定して外す", () => {
    const pending = [
      { kind: "horse", name: "ソダシ" },
      { kind: "theme", name: "展開" },
    ] as const;

    expect(removePendingTagAt([...pending], 0)).toStrictEqual([
      { kind: "theme", name: "展開" },
    ]);
  });
});

describe("参照の更新", () => {
  test("追加すると末尾に入る", () => {
    expect(addLink([], otherLink)).toStrictEqual([otherLink]);
  });

  test("同じ id だけを外す", () => {
    const links = [otherLink];

    expect(removeLink(links, otherLink.id)).toStrictEqual([]);
  });
});

describe("isPlainEnter", () => {
  test("通常の Enter は送信につながる", () => {
    expect(isPlainEnter({ isComposing: false, key: "Enter" })).toBe(true);
  });

  test("IME の変換確定は通す", () => {
    expect(isPlainEnter({ isComposing: true, key: "Enter" })).toBe(false);
  });

  test("Enter 以外のキーは対象外", () => {
    expect(isPlainEnter({ isComposing: false, key: "a" })).toBe(false);
    expect(isPlainEnter({ isComposing: false, key: "Escape" })).toBe(false);
  });
});

describe("preventSubmitOnEnter", () => {
  test("送信につながる Enter のときだけ既定の動作を止める", () => {
    // Arrange
    const calls = { preventDefault: 0 };

    const keyDown = (key: string, isComposing: boolean) => ({
      nativeEvent: { isComposing, key },
      preventDefault: () => {
        calls.preventDefault += 1;
      },
    });

    // Act
    preventSubmitOnEnter(keyDown("Enter", false));
    preventSubmitOnEnter(keyDown("Enter", true));
    preventSubmitOnEnter(keyDown("a", false));

    // Assert
    expect(calls.preventDefault).toBe(1);
  });
});
