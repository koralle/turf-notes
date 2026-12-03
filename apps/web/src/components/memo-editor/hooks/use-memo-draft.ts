import { useBlocker } from "@tanstack/react-router";
import type { MemoDetail, MemoRef } from "@turf-notes/api-contract/schemas";
import type { TagId } from "@turf-notes/domain";
import { useEffect, useMemo, useRef, useState } from "react";

import type { MemoDraft, PendingTag } from "../lib/draft";
import {
  addLink as addLinkTo,
  addPendingTagIfNew,
  addTagId,
  initialDraft,
  isDraftDirty,
  removeLink as removeLinkFrom,
  removePendingTagAt,
  removeTagId,
} from "../lib/draft";
import type { FieldErrorKey, MemoDraftErrors } from "../lib/validation";
import {
  linkLimit,
  linkLimitMessage,
  tagLimit,
  tagLimitMessage,
} from "../lib/validation";

const withoutKeys = (
  errors: MemoDraftErrors,
  keys: FieldErrorKey[]
): MemoDraftErrors => {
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
  const [errors, setErrors] = useState<MemoDraftErrors>({});

  const isDirty = isDraftDirty(draft, initial);

  const dirty = useRef(false);
  useEffect(() => {
    dirty.current = isDirty;
  }, [isDirty]);

  const savedInThisScreen = useRef(false);

  const blocker = useBlocker({
    enableBeforeUnload: () => dirty.current && !savedInThisScreen.current,
    shouldBlockFn: () => dirty.current && !savedInThisScreen.current,
    withResolver: true,
  });

  const clearErrors = (keys: FieldErrorKey[]) => {
    setErrors((prev) => withoutKeys(prev, keys));
  };

  const update = (patch: Partial<MemoDraft>, cleared: FieldErrorKey[]) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    clearErrors(cleared);
  };

  const tagCount = draft.tagIds.length + draft.pendingTags.length;

  return {
    addLink: (link: MemoRef) => {
      if (draft.links.length >= linkLimit) {
        setErrors((prev) => ({ ...prev, links: linkLimitMessage }));

        return;
      }

      update({ links: addLinkTo(draft.links, link) }, ["links"]);
    },
    addPendingTag: (tag: PendingTag) => {
      if (tagCount >= tagLimit) {
        setErrors((prev) => ({ ...prev, tags: tagLimitMessage }));

        return;
      }

      update({ pendingTags: addPendingTagIfNew(draft.pendingTags, tag) }, [
        "tags",
      ]);
    },
    addTag: (id: TagId) => {
      if (tagCount >= tagLimit) {
        setErrors((prev) => ({ ...prev, tags: tagLimitMessage }));

        return;
      }

      update({ tagIds: addTagId(draft.tagIds, id) }, ["tags"]);
    },
    blocker,
    draft,
    errors,
    isDirty,
    markSaved: () => {
      savedInThisScreen.current = true;
    },
    removeLink: (id: MemoRef["id"]) => {
      update({ links: removeLinkFrom(draft.links, id) }, ["links"]);
    },
    removePendingTag: (index: number) => {
      update({ pendingTags: removePendingTagAt(draft.pendingTags, index) }, [
        "tags",
      ]);
    },
    removeTag: (id: TagId) => {
      update({ tagIds: removeTagId(draft.tagIds, id) }, ["tags"]);
    },
    setBody: (body: string) => {
      update({ body }, ["body"]);
    },
    setRaceDate: (raceDate: string) => {
      update({ raceDate }, ["race", "raceDate"]);
    },
    setRaceName: (raceName: string) => {
      update({ raceName }, ["race", "raceName"]);
    },
    setRaceNumber: (raceNumber: string) => {
      update({ raceNumber }, ["race"]);
    },
    setTitle: (title: string) => {
      update({ title }, ["title"]);
    },
    setVenue: (venue: string) => {
      update({ venue }, ["race"]);
    },
    showErrors: (next: MemoDraftErrors) => {
      setErrors(next);
    },
    tagCount,
  };
};
