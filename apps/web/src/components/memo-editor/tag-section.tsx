import { useQuery } from "@tanstack/react-query";
import {
  defaultTagKind,
  normalizeTagName,
  tagKinds,
  tagNameSchema,
} from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { useState } from "react";
import { css } from "styled-system/css";
import * as v from "valibot";

import { kindLabels } from "../../lib/tag-kind";
import { tagsQuery } from "../../rpc/queries";
import { InlineError } from "../inline-error";
import { TagChip } from "../tag-chip";
import type { PendingTag } from "./save";
import { chipWrap, field, label } from "./styles";

/** タグの選択と新規入力。選択状態は保存に使うので親が持つ。 */
export const TagSection = ({
  onAdd,
  onCreatePending,
  onRemove,
  onRemovePending,
  pendingTags,
  selectedIds,
}: {
  onAdd: (id: TagId) => void;
  onCreatePending: (tag: PendingTag) => void;
  onRemove: (id: TagId) => void;
  onRemovePending: (index: number) => void;
  pendingTags: PendingTag[];
  selectedIds: TagId[];
}) => {
  const [newTagName, setNewTagName] = useState("");
  const [newTagKind, setNewTagKind] = useState<TagKind>(defaultTagKind);
  const [newTagError, setNewTagError] = useState<string | null>(null);

  const tags = useQuery(tagsQuery);

  const tagList = tags.data ?? [];
  const selectedIdSet = new Set(selectedIds);

  // 名前の制約は保存時と同じスキーマで見る。チップだけ受け付けて保存で弾かれると、
  // 画面には「保存に失敗しました」しか出ない（どのタグが悪いか分からない）。
  const addTypedTag = () => {
    const parsed = v.safeParse(tagNameSchema, newTagName);

    if (!parsed.success) {
      setNewTagError("タグ名は32文字までです");

      return;
    }

    const name = parsed.output;

    // 既にあるタグを打ち直したときは、新規として積まずにそのタグを選ぶ。
    const existing = tagList.find(
      (tag) => normalizeTagName(tag.name) === normalizeTagName(name)
    );

    if (existing === undefined) {
      onCreatePending({ kind: newTagKind, name });
    } else {
      onAdd(existing.id);
    }

    setNewTagError(null);
    setNewTagName("");
  };

  return (
    <section>
      <div className={label}>タグ</div>
      <div className={chipWrap}>
        {pendingTags.map((tag, index) => (
          <TagChip
            key={`${tag.kind}:${tag.name}`}
            onRemove={() => {
              onRemovePending(index);
            }}
            tag={tag}
          />
        ))}
        {tagList
          .filter((tag) => selectedIdSet.has(tag.id))
          .map((tag) => (
            <TagChip
              key={tag.id}
              onRemove={() => {
                onRemove(tag.id);
              }}
              tag={tag}
            />
          ))}
      </div>
      <div
        className={css({
          display: "flex",
          flexWrap: "wrap",
          gap: "4px",
          mt: "10px",
        })}
      >
        {tagList
          .filter((tag) => !selectedIdSet.has(tag.id))
          .map((tag) => (
            <button
              className={css({ cursor: "pointer", opacity: 0.85 })}
              key={tag.id}
              onClick={() => {
                onAdd(tag.id);
              }}
              type="button"
            >
              <TagChip tag={tag} />
            </button>
          ))}
      </div>
      <div className={css({ display: "flex", gap: "4px", mt: "10px" })}>
        <input
          aria-label="新しいタグ名"
          name="newTagName"
          className={field}
          onChange={(event) => {
            setNewTagName(event.target.value);
            setNewTagError(null);
          }}
          placeholder="新しいタグ"
          value={newTagName}
        />
        <select
          aria-label="タグの種類"
          name="tagKind"
          className={field}
          onChange={(event) => {
            const kind = tagKinds.find(
              (candidate) => candidate === event.target.value
            );

            if (kind !== undefined) {
              setNewTagKind(kind);
            }
          }}
          value={newTagKind}
        >
          {tagKinds.map((kind) => (
            <option key={kind} value={kind}>
              {kindLabels[kind]}
            </option>
          ))}
        </select>
        <button
          className={tagAddButton}
          disabled={newTagName.trim() === ""}
          onClick={addTypedTag}
          type="button"
        >
          追加
        </button>
      </div>
      {newTagError === null ? null : (
        <InlineError className={css({ mt: "6px" })}>{newTagError}</InlineError>
      )}
    </section>
  );
};

const tagAddButton = css({
  color: "accent",
  cursor: "pointer",
  flexShrink: 0,
  fontSize: "12px",
  minH: { base: "44px", md: "auto" },
  px: { base: "4px", md: "0" },
});
