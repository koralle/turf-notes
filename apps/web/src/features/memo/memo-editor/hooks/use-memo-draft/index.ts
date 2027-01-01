import { useBlocker } from "@tanstack/react-router";
import type { MemoDetail, MemoRef } from "@turf-notes/api-contract/schemas";
import type { TagId } from "@turf-notes/domain";
import {
  addLink as addLinkTo,
  initialDraft,
  isDraftDirty,
  linkLimit,
  linkLimitMessage,
  removeLink as removeLinkFrom,
  removePendingTagAt,
  removeTagId,
  tagLimit,
  tagLimitMessage,
} from "@turf-notes/ui";
import type {
  FieldErrorKey,
  MemoDraft,
  MemoDraftErrors,
  PendingTag,
} from "@turf-notes/ui";
import { useCallback, useMemo, useRef, useState } from "react";

const withoutKeys = (
  errors: MemoDraftErrors,
  keys: FieldErrorKey[]
): MemoDraftErrors => {
  // 消すエラーが無い場合は同じ参照を返す（入力のたびに子へ新しい props が流れるのを防ぐ）。
  if (keys.every((key) => errors[key] === undefined)) {
    return errors;
  }

  const next = { ...errors };

  for (const key of keys) {
    next[key] = undefined;
  }

  return next;
};

/** 検証は送信時にまとめて行う（blur では検証しない）。 */
export const useMemoDraft = (memo?: MemoDetail) => {
  const initial = useMemo(() => initialDraft(memo), [memo]);

  const [draft, setDraft] = useState(initial);
  const [savedDraft, setSavedDraft] = useState(initial);
  const [errors, setErrors] = useState<MemoDraftErrors>({});

  const draftRef = useRef(initial);
  const savedBaselineRef = useRef(initial);
  const dirtyRef = useRef(false);
  const lastFocusedBeforeBlockRef = useRef<HTMLElement | null>(null);

  const isDirty = isDraftDirty(draft, savedDraft);

  const blocker = useBlocker({
    enableBeforeUnload: () => dirtyRef.current,
    shouldBlockFn: () => {
      if (!dirtyRef.current) {
        return false;
      }

      // DiscardBar の autoFocus より先に、ブロック時点のフォーカス先を記録する。
      lastFocusedBeforeBlockRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

      return true;
    },
    withResolver: true,
  });

  const clearErrors = useCallback((keys: FieldErrorKey[]) => {
    setErrors((prev) => withoutKeys(prev, keys));
  }, []);

  const update = useCallback(
    (patch: Partial<MemoDraft>, cleared: FieldErrorKey[]) => {
      const prev = draftRef.current;
      const next = { ...prev, ...patch };

      draftRef.current = next;
      dirtyRef.current = isDraftDirty(next, savedBaselineRef.current);
      setDraft(next);
      clearErrors(cleared);
    },
    [clearErrors]
  );

  const addLink = useCallback(
    (link: MemoRef) => {
      if (draftRef.current.links.length >= linkLimit) {
        setErrors((prev) => ({ ...prev, links: linkLimitMessage }));

        return;
      }

      update({ links: addLinkTo(draftRef.current.links, link) }, ["links"]);
    },
    [update]
  );

  const applyTags = useCallback(
    (next: { pendingTags: PendingTag[]; tagIds: TagId[] }) => {
      // タグは「完了」で一式が届くので、上限はここで見る（保存時の検証と二重に持つ）。
      if (next.tagIds.length + next.pendingTags.length > tagLimit) {
        setErrors((prev) => ({ ...prev, tags: tagLimitMessage }));

        return;
      }

      update({ pendingTags: next.pendingTags, tagIds: next.tagIds }, ["tags"]);
    },
    [update]
  );

  const consumeLastFocusedBeforeBlock = useCallback(() => {
    const el = lastFocusedBeforeBlockRef.current;

    lastFocusedBeforeBlockRef.current = null;

    return el;
  }, []);

  const markSaved = useCallback(() => {
    savedBaselineRef.current = draftRef.current;
    dirtyRef.current = false;
    setSavedDraft(draftRef.current);
  }, []);

  const removeLink = useCallback(
    (id: MemoRef["id"]) => {
      update({ links: removeLinkFrom(draftRef.current.links, id) }, ["links"]);
    },
    [update]
  );

  const removePendingTag = useCallback(
    (index: number) => {
      update(
        {
          pendingTags: removePendingTagAt(draftRef.current.pendingTags, index),
        },
        ["tags"]
      );
    },
    [update]
  );

  const removeTag = useCallback(
    (id: TagId) => {
      update({ tagIds: removeTagId(draftRef.current.tagIds, id) }, ["tags"]);
    },
    [update]
  );

  const setBody = useCallback(
    (body: string) => {
      update({ body }, ["body"]);
    },
    [update]
  );

  const setRaceDate = useCallback(
    (raceDate: string) => {
      update({ raceDate }, ["race", "raceDate"]);
    },
    [update]
  );

  const setRaceName = useCallback(
    (raceName: string) => {
      update({ raceName }, ["race", "raceName"]);
    },
    [update]
  );

  const setRaceNumber = useCallback(
    (raceNumber: string) => {
      update({ raceNumber }, ["race"]);
    },
    [update]
  );

  const setTitle = useCallback(
    (title: string) => {
      update({ title }, ["title"]);
    },
    [update]
  );

  const setVenue = useCallback(
    (venue: string) => {
      update({ venue }, ["race"]);
    },
    [update]
  );

  const getDraft = useCallback(() => draftRef.current, []);

  const showErrors = useCallback((next: MemoDraftErrors) => {
    setErrors(next);
  }, []);

  const tagCount = draft.tagIds.length + draft.pendingTags.length;

  return {
    addLink,
    applyTags,
    blocker,
    consumeLastFocusedBeforeBlock,
    draft,
    errors,
    getDraft,
    isDirty,
    markSaved,
    removeLink,
    removePendingTag,
    removeTag,
    setBody,
    setRaceDate,
    setRaceName,
    setRaceNumber,
    setTitle,
    setVenue,
    showErrors,
    tagCount,
  };
};
