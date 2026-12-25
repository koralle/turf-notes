import type { MemoDetail, MemoRef } from "@turf-notes/api-contract/schemas";
import { normalizeTagName } from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";

/** 保存するまでサーバーには作らない（0件タグを残さないため）。 */
export interface PendingTag {
  kind: TagKind;
  name: string;
}

export interface MemoDraft {
  body: string;
  links: MemoRef[];
  pendingTags: PendingTag[];
  raceDate: string;
  raceName: string;
  raceNumber: string;
  tagIds: TagId[];
  title: string;
  venue: string;
}

const emptyDraft = (): MemoDraft => ({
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

export const initialDraft = (memo?: MemoDetail): MemoDraft => {
  if (memo === undefined) {
    return emptyDraft();
  }

  const { race } = memo;

  return {
    body: memo.body,
    links: memo.links,
    pendingTags: [],
    raceDate: race?.date ?? "",
    raceName: race?.name ?? "",
    raceNumber: race?.number.toString() ?? "",
    tagIds: memo.tags.map((tag) => tag.id),
    title: memo.title ?? "",
    venue: race?.venue ?? "",
  };
};

export const isDraftDirty = (draft: MemoDraft, initial: MemoDraft) =>
  JSON.stringify(draft) !== JSON.stringify(initial);

export const addTagId = (ids: TagId[], id: TagId): TagId[] => [
  ...new Set([...ids, id]),
];

export const removeTagId = (ids: TagId[], id: TagId): TagId[] =>
  ids.filter((item) => item !== id);

export const addPendingTagIfNew = (
  pending: PendingTag[],
  tag: PendingTag
): PendingTag[] =>
  pending.some(
    (item) => normalizeTagName(item.name) === normalizeTagName(tag.name)
  )
    ? pending
    : [...pending, tag];

export const removePendingTagAt = (
  pending: PendingTag[],
  index: number
): PendingTag[] => pending.filter((_, itemIndex) => itemIndex !== index);

export const addLink = (links: MemoRef[], link: MemoRef): MemoRef[] => [
  ...links,
  link,
];

export const removeLink = (links: MemoRef[], id: MemoRef["id"]): MemoRef[] =>
  links.filter((link) => link.id !== id);

/** React の合成イベントは isComposing を持たないので nativeEvent を渡す。 */
export interface EnterKey {
  isComposing: boolean;
  key: string;
}

export const isPlainEnter = (event: EnterKey) =>
  event.key === "Enter" && !event.isComposing;

export interface EnterHandlerEvent {
  nativeEvent: EnterKey;
  preventDefault: () => void;
}

export const preventSubmitOnEnter = (event: EnterHandlerEvent) => {
  if (isPlainEnter(event.nativeEvent)) {
    event.preventDefault();
  }
};
