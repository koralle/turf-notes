import { fc, test } from "@fast-check/vitest";
import { memoCreateInputSchema } from "@turf-notes/api-contract/schemas";
import type { MemoRef } from "@turf-notes/api-contract/schemas";
import {
  memoLimits,
  memoId,
  raceNameLimit,
  raceNumbers,
  raceOfInput,
  tagDisplayName,
  tagId,
  tagNameLimit,
  venues,
} from "@turf-notes/domain";
import * as v from "valibot";
import { describe, expect } from "vite-plus/test";

import type { MemoDraft, PendingTag } from "./draft";
import {
  linkLimitMessage,
  resolveFocusTarget,
  tagLimitMessage,
  tagNameError,
  tagNameMessage,
  validateMemoDraft,
} from "./validation";

/**
 * 上限の前後を外さないよう、個数や長さを先に選んでから作る。
 * ランダムな配列の長さは小さい方に寄るので、境界の検証には届かない。
 */
const anyCount = (max: number) => fc.integer({ max, min: 0 });

const anyTagIds = anyCount(22).map((count) =>
  Array.from({ length: count }, (_, index) => tagId(index + 1))
);

const linkIdOf = (index: number) =>
  memoId(`0192f0aa-0000-7000-8000-${String(index + 1).padStart(12, "0")}`);

const anyLinks: fc.Arbitrary<MemoRef[]> = anyCount(52).map((count) =>
  Array.from({ length: count }, (_, index) => ({
    heading: "メモ",
    id: linkIdOf(index),
  }))
);

const anyPendingTags: fc.Arbitrary<PendingTag[]> = anyCount(22).map((count) =>
  Array.from({ length: count }, (_, index) => ({
    kind: "theme" as const,
    name: `タグ${index}`,
  }))
);

const paddedString = (limit: number) =>
  fc.integer({ max: limit + 2, min: 0 }).map((length) => "あ".repeat(length));

const anyTitle = fc.oneof(
  fc.string({ maxLength: 20 }),
  paddedString(memoLimits.title)
);

const anyBody = fc.oneof(
  fc.string({ maxLength: 40 }),
  paddedString(memoLimits.body)
);

const anyRaceDate = fc.oneof(
  fc.constant(""),
  fc
    .date({
      max: new Date("2100-12-31T00:00:00.000Z"),
      min: new Date("1900-01-01T00:00:00.000Z"),
      noInvalidDate: true,
    })
    .map((date) => date.toISOString().slice(0, 10)),
  fc.constantFrom("2026-02-30", "1899-12-31", "2101-01-01", "2026-1-1", "abc")
);

/** 欄から選べる値と、打ち間違いのような読めない値。 */
const anyVenue = fc.oneof(
  fc.constant(""),
  fc.constantFrom(...venues),
  fc.constant("東京 ")
);

const anyRaceNumber = fc.oneof(
  fc.constant(""),
  fc.constantFrom(...raceNumbers.map(String)),
  fc.constantFrom("0", "13", "1.5", "x")
);

const anyRaceName = fc.oneof(
  fc.string({ maxLength: 10 }),
  paddedString(raceNameLimit)
);

/** 保留タグ（`タグn`）と正規化形が重ならない `#名前`。 */
const hashtagsOf = (count: number) =>
  Array.from({ length: count }, (_, index) => `#お題${index}`);

const anyDraft: fc.Arbitrary<MemoDraft> = fc.record({
  body: anyBody,
  links: anyLinks,
  pendingTags: anyPendingTags,
  raceDate: anyRaceDate,
  raceName: anyRaceName,
  raceNumber: anyRaceNumber,
  tagIds: anyTagIds,
  title: anyTitle,
  venue: anyVenue,
});

const validationOf = (draft: MemoDraft) => validateMemoDraft(draft);

const errorsOf = (draft: MemoDraft) => {
  const result = validationOf(draft);

  return result.ok ? {} : result.errors;
};

const raceInputOf = (draft: MemoDraft) => ({
  date: draft.raceDate,
  name: draft.raceName,
  number: draft.raceNumber,
  venue: draft.venue,
});

describe("validateMemoDraft", () => {
  test.prop([anyDraft])("保存できる値は契約（memo write）を通る", (draft) => {
    // Arrange
    const result = validationOf(draft);

    // Act
    const parsed = result.ok
      ? v.safeParse(memoCreateInputSchema, result.payload)
      : null;

    // Assert
    if (result.ok) {
      expect(parsed?.success).toBe(true);
    } else {
      expect(Object.keys(result.errors).length).toBeGreaterThan(0);
    }
  });

  test.prop([anyDraft])("タグ・参照は id だけを、順序ごと渡す", (draft) => {
    // Arrange
    const result = validationOf(draft);

    // Act
    const ids = result.ok
      ? { linkIds: result.payload.linkIds, tagIds: result.payload.tagIds }
      : null;

    // Assert
    if (result.ok) {
      expect(ids).toStrictEqual({
        linkIds: draft.links.map((link) => link.id),
        tagIds: draft.tagIds,
      });
    }
  });

  test.prop([anyDraft])(
    "タイトルは trim 後で測り、空なら null にする",
    (draft) => {
      // Arrange
      const trimmed = draft.title.trim();
      const tooLong = trimmed.length > memoLimits.title;

      // Act
      const result = validationOf(draft);

      // Assert
      expect(result.ok ? undefined : result.errors.title).toBe(
        tooLong ? `タイトルは${memoLimits.title}文字までです` : undefined
      );

      if (result.ok) {
        expect(result.payload.title).toBe(trimmed === "" ? null : trimmed);
      }
    }
  );

  test.prop([anyDraft])(
    "本文は空白だけなら弾き、長さは打ったまま測る",
    (draft) => {
      // Arrange
      let reason: string | undefined;

      if (draft.body.trim() === "") {
        reason = "本文を入力してください";
      } else if (draft.body.length > memoLimits.body) {
        reason = `本文は${memoLimits.body.toLocaleString("en-US")}文字までです`;
      }

      // Act
      const result = validationOf(draft);

      // Assert
      expect(result.ok ? undefined : result.errors.body).toBe(reason);

      if (result.ok) {
        // 前後の空白は落とさず、打ったまま送る
        expect(result.payload.body).toBe(draft.body);
      }
    }
  );

  test.prop([anyDraft])("参照は上限を超えたときだけ弾く", (draft) => {
    // Arrange
    const overLinks = draft.links.length > memoLimits.links;

    // Act
    const errors = errorsOf(draft);

    // Assert
    expect(errors.links).toBe(overLinks ? linkLimitMessage : undefined);
  });

  /**
   * タグの数え上げ用の下書き。本文とタイトルの `#名前` も保存時にタグになるので、
   * 期待値は `extractHashtagNames` を呼ばずに「足した数」として持つ（実装と同じ式を
   * 書くと、式ごと間違っていても通る）。ハッシュタグは保留タグと名前が重ならない
   * 別の語で作り、本文の頭には必ず空白を置いて区切りにする。
   */
  const anyTagCountDraft = fc
    .tuple(anyDraft, fc.integer({ max: 3, min: 0 }))
    .map(([draft, hashtagCount]) => ({
      draft: {
        ...draft,
        body: ["本文", ...hashtagsOf(hashtagCount)].join(" "),
        // `#` が無ければハッシュタグは 0 個。下地の本文・タイトルからは落とす。
        title: draft.title.replaceAll("#", ""),
      },
      tagTotal: draft.tagIds.length + draft.pendingTags.length + hashtagCount,
    }));

  test.prop([anyTagCountDraft])(
    "タグは id・保留・本文の #名前 を足した数で上限を決める",
    ({ draft, tagTotal }) => {
      // Act
      const errors = errorsOf(draft);

      // Assert
      expect(errors.tags).toBe(
        tagTotal > memoLimits.tags ? tagLimitMessage : undefined
      );
    }
  );

  test.prop([anyDraft])(
    "レースは 3つ組の状態をそのまま文言とフォーカス先に写す",
    (draft) => {
      // Arrange
      const { raceDate, raceName } = errorsOf(draft);
      const { kind } = raceOfInput(raceInputOf(draft));

      // Act
      const result = validationOf(draft);

      // Assert
      expect(raceDate).toBe(
        kind === "invalid-date"
          ? "開催日は1900〜2100年の実在する日付を指定してください"
          : undefined
      );
      expect(raceName).toBe(
        kind === "invalid-name"
          ? `レース名は${raceNameLimit}文字までです`
          : undefined
      );

      if (result.ok) {
        expect(result.payload.race === null).toBe(kind === "absent");

        if (result.payload.race !== null) {
          expect(kind).toBe("race");
          expect(result.payload.race).toMatchObject({
            date: draft.raceDate,
            number: Number(draft.raceNumber),
            venue: draft.venue,
          });
        }
      }
    }
  );

  test.prop([anyDraft])(
    "3つ組がそろっていないあいだは保存させない",
    (draft) => {
      // Arrange
      const { kind } = raceOfInput(raceInputOf(draft));

      // Act
      const errors = errorsOf(draft);

      // Assert
      expect(errors.race).toBe(
        kind === "incomplete"
          ? "開催日・競馬場・レース番号は3つそろえてください"
          : undefined
      );
    }
  );
});

describe("resolveFocusTarget", () => {
  test.prop([anyDraft])(
    "エラーがあれば必ず何かの欄へ、無ければどこへも移さない",
    (draft) => {
      // Arrange
      const result = validationOf(draft);

      // Act
      const target = resolveFocusTarget(result.ok ? {} : result.errors, draft);

      // Assert
      expect(target === null).toBe(result.ok);
    }
  );

  test.prop([anyDraft])("タイトルのエラーがあればタイトルへ", (draft) => {
    // Arrange
    const errors = errorsOf(draft);

    // Act
    const target = resolveFocusTarget(errors, draft);

    // Assert
    if (errors.title !== undefined) {
      expect(target).toBe("title");
    }
  });
});

describe("tagNameError", () => {
  test.prop([fc.string()])("表示形が 1〜32 文字のときだけ通す", (name) => {
    // Arrange
    const { length } = tagDisplayName(name);
    const invalid = length < 1 || length > tagNameLimit;

    // Act
    const message = tagNameError(name);

    // Assert
    expect(message).toBe(invalid ? tagNameMessage : null);
  });
});
