import { useQuery } from "@tanstack/react-query";
import type { TagSummary } from "@turf-notes/api-contract/schemas";
import {
  defaultTagKind,
  normalizeTagName,
  tagDisplayName,
  tagKinds,
} from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { Check, Plus } from "lucide-react";
import type { KeyboardEvent } from "react";
import { useId, useRef, useState } from "react";
import {
  Button,
  CheckboxButton,
  CheckboxField,
  Input,
  SearchField,
} from "react-aria-components";
import { cx } from "styled-system/css";

import { kindLabels } from "../../../../../lib/tag-kind";
import { tagsQuery } from "../../../../../rpc/queries";
import { TagKindIcon } from "../../../../tag/tag-kind-icon";
import type { PendingTag } from "../../lib/draft";
import { isPlainEnter } from "../../lib/draft";
import { tagNameError } from "../../lib/validation";
import { field } from "../../styles";
import { SelectField } from "../select-field";
import {
  box,
  boxChecked,
  createButton,
  createLabel,
  createRow,
  empty,
  kindSlot,
  list,
  name as nameClass,
  root,
  row,
  searchError,
  searchSlot,
} from "./styles";

const tagKindOptions = tagKinds.map((kind) => ({
  id: kind,
  label: kindLabels[kind],
}));

export interface TagPickerProps {
  /** 直前に作った種類。閉じても親が覚えている。 */
  kind: TagKind;
  onAddExisting: (tag: TagSummary) => void;
  onCreatePending: (tag: PendingTag) => void;
  onKindChange: (kind: TagKind) => void;
  onRemoveExisting: (id: TagId) => void;
  onRemovePending: (index: number) => void;
  pendingTags: PendingTag[];
  selectedIds: TagId[];
}

/**
 * タグの検索・追加・新規作成。Popover と Sheet はこれを包むだけにして、
 * 見た目と操作を 1 つに保つ。
 */
export const TagPicker = ({
  kind,
  onAddExisting,
  onCreatePending,
  onKindChange,
  onRemoveExisting,
  onRemovePending,
  pendingTags,
  selectedIds,
}: TagPickerProps) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const kindFieldId = useId();

  // 開いたときに初めて取りに行く（編集画面の初期表示では読まない）。
  const tags = useQuery(tagsQuery);
  const allTags = tags.data ?? [];

  const typed = query.trim();
  const normalized = normalizeTagName(query);
  const selectedIdSet = new Set(selectedIds);

  // 空欄では「1文字以上」のエラーを出さない。32文字超は保存時と同じ文言で止める。
  const nameError = typed === "" ? null : tagNameError(query);

  const matches = allTags
    .filter(
      (tag) =>
        normalized === "" || normalizeTagName(tag.name).includes(normalized)
    )
    // 付いているものを上に集める。toSorted は安定なので、同じ順位では一覧の順を保つ。
    .toSorted(
      (a, b) =>
        Number(selectedIdSet.has(b.id)) - Number(selectedIdSet.has(a.id))
    );

  const exists = [...allTags, ...pendingTags].some(
    (tag) => normalizeTagName(tag.name) === normalized
  );

  const canCreate = typed !== "" && nameError === null && !exists;

  const create = () => {
    if (!canCreate) {
      return;
    }

    onCreatePending({ kind, name: tagDisplayName(query) });
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <div className={root}>
      <div className={searchSlot}>
        <SearchField aria-label="タグを検索" onChange={setQuery} value={query}>
          <Input
            className={field}
            onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
              // 検索欄の Enter は新規作成に使う（メモの保存は明示的な操作のまま。FR-M2）。
              if (isPlainEnter(event.nativeEvent) && canCreate) {
                event.preventDefault();
                create();
              }
            }}
            placeholder="タグを検索"
            ref={inputRef}
            // 開いたらすぐ打てるようにする（RAC はダイアログ本体にフォーカスするため）。
            autoFocus
          />
        </SearchField>
        {nameError === null ? null : (
          <span className={searchError}>{nameError}</span>
        )}
      </div>

      {canCreate ? (
        <div className={createRow}>
          <Button className={createButton} onPress={create}>
            <Plus aria-hidden="true" size={12} />
            <span className={createLabel}>
              『{tagDisplayName(query)}』を作成
            </span>
          </Button>
          {/* 種類は普段触らないので、行の中に小さく置く。 */}
          <div className={kindSlot}>
            <SelectField
              id={kindFieldId}
              label="種類"
              onChange={(value) => {
                const next = tagKinds.find((candidate) => candidate === value);

                if (next !== undefined) {
                  onKindChange(next);
                }
              }}
              options={tagKindOptions}
              placeholder={kindLabels[defaultTagKind]}
              value={kind}
            />
          </div>
        </div>
      ) : null}

      <div className={list}>
        {pendingTags.map((tag, index) => (
          <CheckboxField
            isSelected
            key={`pending:${tag.kind}:${tag.name}`}
            onChange={() => {
              onRemovePending(index);
            }}
          >
            {({ isSelected }) => (
              <CheckboxButton className={row}>
                <span className={cx(box, isSelected && boxChecked)}>
                  {isSelected ? <Check aria-hidden="true" size={12} /> : null}
                </span>
                <TagKindIcon kind={tag.kind} />
                <span className={nameClass}>{tag.name}</span>
              </CheckboxButton>
            )}
          </CheckboxField>
        ))}
        {matches.map((tag) => (
          <CheckboxField
            isSelected={selectedIdSet.has(tag.id)}
            key={tag.id}
            onChange={(isSelected) => {
              if (isSelected) {
                onAddExisting(tag);
              } else {
                onRemoveExisting(tag.id);
              }
            }}
            value={String(tag.id)}
          >
            {({ isSelected }) => (
              <CheckboxButton className={row}>
                <span className={cx(box, isSelected && boxChecked)}>
                  {isSelected ? <Check aria-hidden="true" size={12} /> : null}
                </span>
                <TagKindIcon kind={tag.kind} />
                <span className={nameClass}>{tag.name}</span>
              </CheckboxButton>
            )}
          </CheckboxField>
        ))}
        {allTags.length === 0 && pendingTags.length === 0 ? (
          <span className={empty}>タグはまだありません</span>
        ) : null}
      </div>
    </div>
  );
};
