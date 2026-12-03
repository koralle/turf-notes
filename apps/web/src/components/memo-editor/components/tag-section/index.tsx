import { useQuery } from "@tanstack/react-query";
import {
  defaultTagKind,
  normalizeTagName,
  tagDisplayName,
  tagIdOf,
  tagKinds,
} from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { Plus, Tag as TagIcon, X } from "lucide-react";
import type { KeyboardEvent } from "react";
import { useState } from "react";
import {
  Button,
  FieldError,
  Input,
  Label,
  Tag,
  TagGroup,
  TagList,
  TextField,
} from "react-aria-components";
import type { Key } from "react-aria-components";
import { css, cx } from "styled-system/css";

import { kindLabels, tagDotOf } from "../../../../lib/tag-kind";
import { tagsQuery } from "../../../../rpc/queries";
import { InlineError } from "../../../inline-error";
import { TagChip } from "../../../tag-chip";
import { tagChipClass, tagDotClass } from "../../../tag-chip/styles";
import type { PendingTag } from "../../lib/draft";
import { isPlainEnter } from "../../lib/draft";
import type { MemoDraftErrors } from "../../lib/validation";
import { tagNameError } from "../../lib/validation";
import {
  chipWrap,
  errorSpacing,
  field,
  hiddenLabel,
  label,
} from "../../styles";
import { SelectField } from "../select-field";

const tagRow = css({ display: "flex", gap: "4px", mt: "10px" });

const candidateRow = css({
  display: "flex",
  flexWrap: "wrap",
  gap: "4px",
  mt: "10px",
});

const candidateButton = css({ cursor: "pointer", opacity: 0.85 });

const addButton = css({
  alignItems: "center",
  color: "accent",
  cursor: "pointer",
  display: "flex",
  flexShrink: 0,
  fontSize: "12px",
  gap: "2px",
  minH: { base: "44px", md: "auto" },
  px: { base: "4px", md: "0" },
});

const removeButton = css({
  color: "faint",
  cursor: "pointer",
  fontSize: "10px",
  ml: "1px",
});

const block = css({ display: "block" });

const pendingPrefix = "pending:";

const tagKindOptions = tagKinds.map((kind) => ({
  id: kind,
  label: kindLabels[kind],
}));

export const TagSection = ({
  errors,
  inputId,
  onAdd,
  onCreatePending,
  onRemove,
  onRemovePending,
  pendingTags,
  selectedIds,
}: {
  errors: MemoDraftErrors;
  inputId: string;
  onAdd: (id: TagId) => void;
  onCreatePending: (tag: PendingTag) => void;
  onRemove: (id: TagId) => void;
  onRemovePending: (index: number) => void;
  pendingTags: PendingTag[];
  selectedIds: TagId[];
}) => {
  const [newTagName, setNewTagName] = useState("");
  const [newTagKind, setNewTagKind] = useState<TagKind>(defaultTagKind);
  const [nameError, setNameError] = useState<string | null>(null);

  const tags = useQuery(tagsQuery);

  const tagList = tags.data ?? [];
  const selectedIdSet = new Set(selectedIds);
  const selectedTags = tagList.filter((tag) => selectedIdSet.has(tag.id));

  // 名前の制約を保存時と同じスキーマで見る。ここで弾かないと、チップだけ受け付けて
  // 保存で失敗し、画面には「保存に失敗しました」しか出ない（どのタグが悪いか分からない）。
  const addTypedTag = () => {
    const invalid = tagNameError(newTagName);

    if (invalid !== null) {
      setNameError(invalid);

      return;
    }

    const name = tagDisplayName(newTagName);

    const existing = tagList.find(
      (tag) => normalizeTagName(tag.name) === normalizeTagName(name)
    );

    if (existing === undefined) {
      onCreatePending({ kind: newTagKind, name });
    } else {
      onAdd(existing.id);
    }

    setNameError(null);
    setNewTagName("");
  };

  const removeChips = (keys: Set<Key>) => {
    for (const key of keys) {
      const raw = String(key);

      if (raw.startsWith(pendingPrefix)) {
        onRemovePending(Number(raw.slice(pendingPrefix.length)));
        continue;
      }

      const id = tagIdOf(raw);

      if (id !== null) {
        onRemove(id);
      }
    }
  };

  return (
    <section>
      <div className={label}>
        <TagIcon aria-hidden="true" size={12} />
        タグ
      </div>
      {errors.tags === undefined ? null : (
        <InlineError className={errorSpacing}>{errors.tags}</InlineError>
      )}
      <TagGroup aria-label="タグ" onRemove={removeChips}>
        <TagList className={chipWrap}>
          {pendingTags.map((tag, index) => (
            <Tag
              className={tagChipClass}
              id={`${pendingPrefix}${index}`}
              key={`${tag.kind}:${tag.name}`}
              textValue={tag.name}
            >
              <span className={cx(tagDotClass, tagDotOf[tag.kind])} />
              {tag.name}
              <Button
                aria-label={`${tag.name} を外す`}
                className={removeButton}
                slot="remove"
              >
                <X aria-hidden="true" size={10} />
              </Button>
            </Tag>
          ))}
          {selectedTags.map((tag) => (
            <Tag
              className={tagChipClass}
              id={String(tag.id)}
              key={tag.id}
              textValue={tag.name}
            >
              <span className={cx(tagDotClass, tagDotOf[tag.kind])} />
              {tag.name}
              <Button
                aria-label={`${tag.name} を外す`}
                className={removeButton}
                slot="remove"
              >
                <X aria-hidden="true" size={10} />
              </Button>
            </Tag>
          ))}
        </TagList>
      </TagGroup>
      <div className={candidateRow}>
        {tagList
          .filter((tag) => !selectedIdSet.has(tag.id))
          .map((tag) => (
            <Button
              className={candidateButton}
              key={tag.id}
              onPress={() => {
                onAdd(tag.id);
              }}
            >
              <TagChip tag={tag} />
            </Button>
          ))}
      </div>
      <div className={tagRow}>
        <TextField
          className={block}
          id={inputId}
          isInvalid={nameError !== null}
          onChange={(value) => {
            setNewTagName(value);
            setNameError(null);
          }}
          value={newTagName}
        >
          <Label className={hiddenLabel}>新しいタグ名</Label>
          {nameError === null ? null : (
            <FieldError className={errorSpacing}>{nameError}</FieldError>
          )}
          <Input
            className={field}
            onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
              // 新規タグ名だけは Enter で追加する（メモ本体と参照検索は Enter で送信しない。FR-M2）。
              if (!isPlainEnter(event.nativeEvent)) {
                return;
              }

              event.preventDefault();
              addTypedTag();
            }}
            placeholder="新しいタグ"
          />
        </TextField>
        <SelectField
          id={`${inputId}-kind`}
          label="タグの種類"
          onChange={(value) => {
            const kind = tagKinds.find((candidate) => candidate === value);

            if (kind !== undefined) {
              setNewTagKind(kind);
            }
          }}
          options={tagKindOptions}
          placeholder={kindLabels[defaultTagKind]}
          value={newTagKind}
        />
        <Button
          className={addButton}
          isDisabled={newTagName.trim() === ""}
          onPress={addTypedTag}
        >
          <Plus aria-hidden="true" size={12} />
          追加
        </Button>
      </div>
    </section>
  );
};
