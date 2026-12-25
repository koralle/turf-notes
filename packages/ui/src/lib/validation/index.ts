import type { MemoId, Race, RaceInputResult, TagId } from "@turf-notes/domain";
import {
  extractHashtagNames,
  memoLimits,
  normalizeTagName,
  raceNameLimit,
  raceOfInput,
  tagNameLimit,
  tagNameSchema,
} from "@turf-notes/domain";
import * as v from "valibot";

import type { MemoDraft } from "../draft";

export const tagLimit = memoLimits.tags;
export const linkLimit = memoLimits.links;
export const tagLimitMessage = `タグは${memoLimits.tags}個までです`;
export const linkLimitMessage = `参照は${memoLimits.links}件までです`;
export const tagNameMessage = `タグ名は${tagNameLimit}文字までです`;

export const raceIncompleteMessage =
  "開催日・競馬場・レース番号は3つそろえてください";

/** 打ち込んだ時点で止める（保存まで待たない。理由は tag-section を見よ）。 */
export const tagNameError = (name: string): string | null =>
  v.safeParse(tagNameSchema, name).success ? null : tagNameMessage;

export type FieldErrorKey =
  | "title"
  | "body"
  | "race"
  | "raceDate"
  | "raceName"
  | "tags"
  | "links";

export type MemoDraftErrors = {
  [K in FieldErrorKey]?: string | undefined;
};

export type FocusTarget =
  | "title"
  | "body"
  | "raceDate"
  | "venue"
  | "raceNumber"
  | "raceName"
  | "tagName"
  | "refQuery";

export interface MemoPayload {
  body: string;
  linkIds: MemoId[];
  race: Race | null;
  tagIds: TagId[];
  title: string | null;
}

export type MemoValidation =
  | { errors: MemoDraftErrors; ok: false }
  | { ok: true; payload: MemoPayload };

const titleError = (title: string): MemoDraftErrors =>
  title.trim().length > memoLimits.title
    ? { title: `タイトルは${memoLimits.title}文字までです` }
    : {};

/** trim するのは空判定のためで、送る値は打ったまま。 */
const bodyError = (body: string): MemoDraftErrors => {
  if (body.trim().length === 0) {
    return { body: "本文を入力してください" };
  }

  return body.length > memoLimits.body
    ? { body: `本文は${memoLimits.body.toLocaleString("en-US")}文字までです` }
    : {};
};

const toRaceInput = (draft: MemoDraft) => ({
  date: draft.raceDate,
  name: draft.raceName,
  number: draft.raceNumber,
  venue: draft.venue,
});

const raceMessages: Record<
  Exclude<RaceInputResult["kind"], "race">,
  MemoDraftErrors
> = {
  absent: {},
  incomplete: { race: raceIncompleteMessage },
  "invalid-date": {
    raceDate: "開催日は1900〜2100年の実在する日付を指定してください",
  },
  "invalid-name": { raceName: `レース名は${raceNameLimit}文字までです` },
};

const raceErrors = (draft: MemoDraft): MemoDraftErrors => {
  const result = raceOfInput(toRaceInput(draft));

  return result.kind === "race" ? {} : raceMessages[result.kind];
};

const countErrors = (draft: MemoDraft): MemoDraftErrors => {
  const errors: MemoDraftErrors = {};

  // 本文・タイトルの #名前 は保存時にタグになる。保留タグとして選んだ分を除いて数える。
  // 既存タグとして選んだ分とは同一視できないため多めに数える（上限付近だけ保守的）。
  const pendingNames = new Set(
    draft.pendingTags.map((tag) => normalizeTagName(tag.name))
  );

  const hashtagCount = extractHashtagNames(
    `${draft.title}\n${draft.body}`
  ).filter((name) => !pendingNames.has(normalizeTagName(name))).length;

  if (
    draft.tagIds.length + draft.pendingTags.length + hashtagCount >
    tagLimit
  ) {
    errors.tags = tagLimitMessage;
  }

  if (draft.links.length > linkLimit) {
    errors.links = linkLimitMessage;
  }

  return errors;
};

const raceOfDraft = (draft: MemoDraft): Race | null => {
  const result = raceOfInput(toRaceInput(draft));

  return result.kind === "race" ? result.race : null;
};

export const validateMemoDraft = (draft: MemoDraft): MemoValidation => {
  const errors: MemoDraftErrors = {
    ...titleError(draft.title),
    ...bodyError(draft.body),
    ...raceErrors(draft),
    ...countErrors(draft),
  };

  if (Object.keys(errors).length > 0) {
    return { errors, ok: false };
  }

  const title = draft.title.trim();

  return {
    ok: true,
    payload: {
      body: draft.body,
      linkIds: draft.links.map((link) => link.id),
      race: raceOfDraft(draft),
      tagIds: draft.tagIds,
      title: title === "" ? null : title,
    },
  };
};

export const resolveFocusTarget = (
  errors: MemoDraftErrors,
  draft: MemoDraft
): FocusTarget | null => {
  if (errors.title !== undefined) {
    return "title";
  }

  if (errors.body !== undefined) {
    return "body";
  }

  if (errors.race !== undefined) {
    if (draft.raceDate === "") {
      return "raceDate";
    }

    return draft.venue === "" ? "venue" : "raceNumber";
  }

  if (errors.raceDate !== undefined) {
    return "raceDate";
  }

  if (errors.raceName !== undefined) {
    return "raceName";
  }

  if (errors.tags !== undefined) {
    return "tagName";
  }

  return errors.links === undefined ? null : "refQuery";
};
