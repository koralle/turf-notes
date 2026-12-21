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

import type { PendingTag } from "../../lib/draft";
import { isPlainEnter } from "../../lib/draft";
import { kindLabels } from "../../lib/tag-kind";
import { tagNameError } from "../../lib/validation";
import { field } from "../../styles";
import { SelectField } from "../select-field";
import { TagKindIcon } from "../tag-kind-icon";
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
  /** 付いているタグを先頭に一覧表示する（モーダルの初期状態の可視化）。 */
  showAttachedTags?: boolean | undefined;
  /** 本文・タイトルの原文。候補サジェスト（出現・#宣言）用。無ければ候補は出ない。 */
  sourceText?: string | undefined;
}

/**
 * タグの検索・追加・新規作成の見た目と操作。Popover と Sheet はこれを包むだけにして、
 * 見た目と操作を 1 つに保つ。一覧は props で受け取り、取得は器が持つ。
 */
export interface TagPickerCoreProps extends TagPickerProps {
  /** 一覧。取得は器（アプリ側）が持つので、中核は props だけで描ける。 */
  allTags: TagPickerTag[];
}

/**
 * 一覧の1件。件数と最終利用日時は任意で、無ければ名前順のまま並ぶ。
 * サーバーは TagWithCount を返すので、器がそのまま渡せる。
 */
export type TagPickerTag = TagSummary & {
  lastUsedAt?: number | null;
  memoCount?: number;
};

export const TagPickerCore = ({
  allTags,
  kind,
  onAddExisting,
  onCreatePending,
  onKindChange,
  onRemoveExisting,
  onRemovePending,
  pendingTags,
  selectedIds,
}: TagPickerCoreProps) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const kindFieldId = useId();
  const searchErrorId = useId();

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
    // 付いているものを上に集める。空検索のときだけ、次に最終利用日時の新しい順。
    // toSorted は安定なので、同じ順位では一覧の順を保つ。
    .toSorted((a, b) => {
      const selectedOrder =
        Number(selectedIdSet.has(b.id)) - Number(selectedIdSet.has(a.id));

      if (selectedOrder !== 0 || normalized !== "") {
        return selectedOrder;
      }

      return (b.lastUsedAt ?? -1) - (a.lastUsedAt ?? -1);
    });

  const exists = [...allTags, ...pendingTags].some(
    (tag) => normalizeTagName(tag.name) === normalized
  );

  const canCreate = typed !== "" && nameError === null && !exists;

  const create = () => {
    /* v8 ignore if -- @preserve 作成ボタンと検索欄の Enter は canCreate で gate 済みのため到達しない */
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
            {...(nameError === null
              ? {}
              : { "aria-describedby": searchErrorId, "aria-invalid": true })}
            className={field}
            onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
              // 検索欄の Enter は確定に使う。完全一致する既存タグがあれば付与し、
              // 無ければ新規作成する（メモの保存は明示的な操作のまま。FR-M2）。
              if (!isPlainEnter(event.nativeEvent)) {
                return;
              }

              const exact = allTags.find(
                (tag) =>
                  normalizeTagName(tag.name) === normalized &&
                  !selectedIdSet.has(tag.id)
              );

              if (exact !== undefined && nameError === null) {
                event.preventDefault();
                onAddExisting(exact);
                setQuery("");
                inputRef.current?.focus();

                return;
              }

              if (canCreate) {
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
          <span className={searchError} id={searchErrorId}>
            {nameError}
          </span>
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

                /* v8 ignore else -- @preserve 選択肢は tagKinds から作るので、当たらない値は来ない */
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
            {() => (
              <CheckboxButton className={row}>
                {/* 保留タグは常に選択済みなので、チェックの有無で分岐しない。 */}
                <span className={cx(box, boxChecked)}>
                  <Check aria-hidden="true" size={12} />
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
