import { useQuery } from "@tanstack/react-query";
import {
  defaultTagKind,
  normalizeTagName,
  tagKinds,
  tagNameSchema,
} from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import {
  Button as RacButton,
  Input,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  TextField,
} from "react-aria-components";
import { css, cx } from "styled-system/css";
import * as v from "valibot";

import { kindLabels } from "../../lib/tag-kind";
import { tagsQuery } from "../../rpc/queries";
import { InlineError } from "../inline-error";
import { TagChip } from "../tag-chip";
import type { PendingTag } from "./save";
import {
  chipWrap,
  field,
  label,
  listBox,
  listItem,
  listPopover,
  popover,
  selectButton,
  selectValue,
} from "./styles";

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
            <RacButton
              className={candidateChip}
              key={tag.id}
              onPress={() => {
                onAdd(tag.id);
              }}
            >
              <TagChip tag={tag} />
            </RacButton>
          ))}
      </div>
      <div className={css({ display: "flex", gap: "4px", mt: "10px" })}>
        <div className={growCell}>
          <TextField
            aria-label="新しいタグ名"
            onChange={(value) => {
              setNewTagName(value);
              setNewTagError(null);
            }}
            value={newTagName}
          >
            <Input
              className={field}
              name="newTagName"
              placeholder="新しいタグ"
            />
          </TextField>
        </div>
        <div className={growCell}>
          <Select
            aria-label="タグの種類"
            name="tagKind"
            onChange={(key) => {
              const kind = tagKinds.find((candidate) => candidate === key);

              if (kind !== undefined) {
                setNewTagKind(kind);
              }
            }}
            value={newTagKind}
          >
            <RacButton className={cx(field, selectButton)}>
              <SelectValue className={selectValue} />
              <ChevronDown aria-hidden size={13} />
            </RacButton>
            <Popover className={cx(popover, listPopover)}>
              <ListBox className={listBox}>
                {tagKinds.map((kind) => (
                  <ListBoxItem className={listItem} id={kind} key={kind}>
                    {kindLabels[kind]}
                  </ListBoxItem>
                ))}
              </ListBox>
            </Popover>
          </Select>
        </div>
        <RacButton
          className={tagAddButton}
          isDisabled={newTagName.trim() === ""}
          onPress={addTypedTag}
        >
          追加
        </RacButton>
      </div>
      {newTagError === null ? null : (
        <InlineError className={css({ mt: "6px" })}>{newTagError}</InlineError>
      )}
    </section>
  );
};

const candidateChip = css({ cursor: "pointer", opacity: 0.85 });

/** 名前と種類で半分ずつ分ける（`field` は `w: 100%` なので器の側で縮められるようにする）。 */
const growCell = css({ flex: 1, minW: 0 });

const tagAddButton = css({
  color: "accent",
  cursor: "pointer",
  flexShrink: 0,
  fontSize: "12px",
  minH: { base: "44px", md: "auto" },
  px: { base: "4px", md: "0" },
});
