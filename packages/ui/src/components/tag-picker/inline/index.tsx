import type { TagSummary } from "@turf-notes/api-contract/schemas";
import {
  defaultTagKind,
  extractHashtagNames,
  findMentionedTagNames,
  normalizeTagName,
  tagDisplayName,
  tagKinds,
} from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { Check, Plus, X } from "lucide-react";
import type { KeyboardEvent } from "react";
import { useId, useRef, useState } from "react";
import {
  Button,
  Input,
  SearchField,
  ToggleButton,
} from "react-aria-components";
import { cx } from "styled-system/css";

import { isPlainEnter } from "../../../lib/draft";
import type { PendingTag } from "../../../lib/draft";
import { kindLabels } from "../../../lib/tag-kind";
import { tagNameError } from "../../../lib/validation";
import { field } from "../../../styles";
import { SelectField } from "../../select-field";
import { tagChipColorOf } from "../../tag-chip/styles";
import { TagKindIcon } from "../../tag-kind-icon";
import {
  attachedLabel,
  candidateChip,
  candidateChipNew,
  candidateDismiss,
  candidateKindSlot,
  candidateMain,
  createStack,
  empty,
  inlineCreateButton,
  inlineCreateLabel,
  inlineCreateRow,
  inlineLabel,
  inlineRoot,
  inlineScroll,
  kindSlot,
  list,
  name as nameClass,
  resultRow,
  searchError,
  searchSlot,
  suggestionChip,
  suggestionWrap,
} from "../styles";

const tagKindOptions = tagKinds.map((kind) => ({
  id: kind,
  label: kindLabels[kind],
}));

/** 最近順の比較。使ったことの無いタグは最後に回す。 */
const lastUsedOf = (tag: TagPickerTag): number => tag.lastUsedAt ?? -1;

/** 一覧の1件。件数と最終利用日時は任意で、無ければ名前順のまま並ぶ。 */
export type TagPickerTag = TagSummary & {
  lastUsedAt?: number | null;
  memoCount?: number;
};

/** タグの検索・追加・新規作成の見た目と操作。取得は器（アプリ側）が持つ。 */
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

/** 中核が受け取る props。一覧は props で受け取り、取得は器が持つ。 */
export interface TagPickerCoreProps extends TagPickerProps {
  allTags: TagPickerTag[];
}

const tagGroupsOf = ({
  allTags,
  dismissed,
  normalized,
  pendingTags,
  selectedIdSet,
  selectedIds,
  sourceText,
}: {
  allTags: TagPickerTag[];
  dismissed: ReadonlySet<string>;
  normalized: string;
  pendingTags: PendingTag[];
  selectedIdSet: ReadonlySet<TagId>;
  selectedIds: TagId[];
  sourceText: string;
}) => {
  // 付いている順（選んだ順）に名前を引く。モーダルの初期状態として先頭に出す。
  const attachedTags = selectedIds.flatMap((id) => {
    const tag = allTags.find((candidate) => candidate.id === id);

    return tag === undefined ? [] : [tag];
  });

  const matches = allTags
    .filter((tag) => normalizeTagName(tag.name).includes(normalized))
    .toSorted(
      (a, b) =>
        Number(selectedIdSet.has(b.id)) - Number(selectedIdSet.has(a.id))
    );

  const hashtagNames = extractHashtagNames(sourceText);

  const tagByNormalized = new Map(
    allTags.map((tag) => [normalizeTagName(tag.name), tag])
  );

  const pendingNameSet = new Set(
    pendingTags.map((tag) => normalizeTagName(tag.name))
  );

  const hashtagExisting = hashtagNames.flatMap((name) => {
    const tag = tagByNormalized.get(normalizeTagName(name));

    return tag !== undefined && !selectedIdSet.has(tag.id) ? [tag] : [];
  });

  const hashtagNew = hashtagNames.filter((name) => {
    const key = normalizeTagName(name);

    return !tagByNormalized.has(key) && !pendingNameSet.has(key);
  });

  const mentioned: TagPickerTag[] = [];

  for (const name of findMentionedTagNames(
    sourceText,
    allTags.map((tag) => tag.name)
  )) {
    const tag = tagByNormalized.get(normalizeTagName(name));

    if (
      tag !== undefined &&
      !selectedIdSet.has(tag.id) &&
      !dismissed.has(normalizeTagName(name)) &&
      !hashtagExisting.some((existing) => existing.id === tag.id)
    ) {
      mentioned.push(tag);
    }
  }

  const candidateIds = new Set([
    ...hashtagExisting.map((tag) => tag.id),
    ...mentioned.map((tag) => tag.id),
  ]);

  const recent = allTags
    .filter((tag) => !selectedIdSet.has(tag.id) && !candidateIds.has(tag.id))
    .toSorted((a, b) => lastUsedOf(b) - lastUsedOf(a))
    .slice(0, 8);

  return {
    attachedTags,
    hasCandidates:
      hashtagExisting.length > 0 ||
      hashtagNew.length > 0 ||
      mentioned.length > 0,
    hashtagExisting,
    hashtagNew,
    matches,
    mentioned,
    recent,
  };
};

const AttachedTagsSection = ({
  attachedTags,
  onRemoveExisting,
  onRemovePending,
  pendingTags,
}: {
  attachedTags: TagPickerTag[];
  onRemoveExisting: (id: TagId) => void;
  onRemovePending: (index: number) => void;
  pendingTags: PendingTag[];
}) => {
  if (attachedTags.length === 0 && pendingTags.length === 0) {
    return null;
  }

  return (
    <>
      <span className={inlineLabel}>付いているタグ</span>
      <div className={suggestionWrap}>
        {pendingTags.map((tag, index) => (
          <span
            className={cx(candidateChip, tagChipColorOf[tag.kind])}
            key={`pending:${tag.kind}:${tag.name}`}
          >
            <span className={attachedLabel}>
              <TagKindIcon kind={tag.kind} />
              {tag.name}
            </span>
            <Button
              aria-label={`${tag.name}を外す`}
              className={candidateDismiss}
              onPress={() => {
                onRemovePending(index);
              }}
            >
              <X aria-hidden="true" size={12} />
            </Button>
          </span>
        ))}
        {attachedTags.map((tag) => (
          <span
            className={cx(candidateChip, tagChipColorOf[tag.kind])}
            key={tag.id}
          >
            <span className={attachedLabel}>
              <TagKindIcon kind={tag.kind} />
              {tag.name}
            </span>
            <Button
              aria-label={`${tag.name}を外す`}
              className={candidateDismiss}
              onPress={() => {
                onRemoveExisting(tag.id);
              }}
            >
              <X aria-hidden="true" size={12} />
            </Button>
          </span>
        ))}
      </div>
    </>
  );
};

const CandidatesSection = ({
  candidateKindFieldId,
  hashtagExisting,
  hashtagNew,
  kindTarget,
  mentioned,
  onAddExisting,
  onCreatePending,
  onDismissMentioned,
  onKindChange,
  onKindTargetChange,
}: {
  candidateKindFieldId: string;
  hashtagExisting: TagPickerTag[];
  hashtagNew: string[];
  kindTarget: string | null;
  mentioned: TagPickerTag[];
  onAddExisting: (tag: TagSummary) => void;
  onCreatePending: (tag: PendingTag) => void;
  onDismissMentioned: (name: string) => void;
  onKindChange: (kind: TagKind) => void;
  onKindTargetChange: (value: string | null) => void;
}) => (
  <>
    <span className={inlineLabel}>本文の候補</span>
    <div className={suggestionWrap}>
      {hashtagExisting.map((tag) => (
        <span
          className={cx(candidateChip, tagChipColorOf[tag.kind])}
          key={tag.id}
        >
          <Button
            className={candidateMain}
            onPress={() => {
              onAddExisting(tag);
            }}
          >
            <TagKindIcon kind={tag.kind} />
            {tag.name}
          </Button>
        </span>
      ))}
      {hashtagNew.map((name) => (
        <span className={cx(candidateChip, candidateChipNew)} key={name}>
          <Button
            className={candidateMain}
            onPress={() => {
              onKindTargetChange(kindTarget === name ? null : name);
            }}
          >
            #{name}
          </Button>
        </span>
      ))}
      {mentioned.map((tag) => (
        <span
          className={cx(candidateChip, tagChipColorOf[tag.kind])}
          key={tag.id}
        >
          <Button
            className={candidateMain}
            onPress={() => {
              onAddExisting(tag);
            }}
          >
            <TagKindIcon kind={tag.kind} />
            {tag.name}
          </Button>
          <Button
            aria-label={`${tag.name}を候補から外す`}
            className={candidateDismiss}
            onPress={() => {
              onDismissMentioned(tag.name);
            }}
          >
            <X aria-hidden="true" size={12} />
          </Button>
        </span>
      ))}
    </div>
    {kindTarget === null ? null : (
      <div className={inlineCreateRow}>
        <span className={inlineLabel}>『{kindTarget}』の種類</span>
        <div className={candidateKindSlot}>
          <SelectField
            id={candidateKindFieldId}
            label="種類"
            onChange={(value) => {
              const next = tagKinds.find((candidate) => candidate === value);

              /* v8 ignore else -- @preserve 選択肢は tagKinds から作るので、当たらない値は来ない */
              if (next !== undefined) {
                onKindChange(next);
                onCreatePending({ kind: next, name: kindTarget });
                onKindTargetChange(null);
              }
            }}
            options={tagKindOptions}
            placeholder="種類を選ぶ"
            value=""
          />
        </div>
      </div>
    )}
  </>
);

const RecentTagsSection = ({
  onAddExisting,
  recent,
}: {
  onAddExisting: (tag: TagSummary) => void;
  recent: TagPickerTag[];
}) => {
  if (recent.length === 0) {
    return <span className={empty}>タグはまだありません</span>;
  }

  return (
    <>
      <span className={inlineLabel}>最近使ったタグ</span>
      <div className={suggestionWrap}>
        {recent.map((tag) => (
          <Button
            className={suggestionChip}
            key={tag.id}
            onPress={() => {
              onAddExisting(tag);
            }}
          >
            <TagKindIcon kind={tag.kind} />
            {tag.name}
          </Button>
        ))}
      </div>
    </>
  );
};

const MatchesSection = ({
  canCreate,
  emptyMessage,
  kind,
  kindFieldId,
  matches,
  query,
  selectedIdSet,
  onAddExisting,
  onCreate,
  onKindChange,
  onRemoveExisting,
}: {
  canCreate: boolean;
  emptyMessage: string;
  kind: TagKind;
  kindFieldId: string;
  matches: TagPickerTag[];
  query: string;
  selectedIdSet: ReadonlySet<TagId>;
  onAddExisting: (tag: TagSummary) => void;
  onCreate: () => void;
  onKindChange: (kind: TagKind) => void;
  onRemoveExisting: (id: TagId) => void;
}) => (
  <>
    <div className={list}>
      {matches.map((tag) => {
        const selected = selectedIdSet.has(tag.id);

        return (
          <ToggleButton
            className={resultRow}
            isSelected={selected}
            key={tag.id}
            onPress={() => {
              if (selected) {
                onRemoveExisting(tag.id);
              } else {
                onAddExisting(tag);
              }
            }}
          >
            <TagKindIcon kind={tag.kind} />
            <span className={nameClass}>{tag.name}</span>
            {selected ? (
              <Check aria-hidden="true" size={16} />
            ) : (
              <Plus aria-hidden="true" size={16} />
            )}
          </ToggleButton>
        );
      })}
      {matches.length === 0 ? (
        <span className={empty}>{emptyMessage}</span>
      ) : null}
    </div>
    {canCreate ? (
      <div className={createStack}>
        <Button className={inlineCreateButton} onPress={onCreate}>
          <Plus aria-hidden="true" size={12} />
          <span className={inlineCreateLabel}>
            『{tagDisplayName(query)}』を作成
          </span>
        </Button>
        <div className={inlineCreateRow}>
          <span className={inlineLabel}>種類</span>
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
      </div>
    ) : null}
  </>
);

/**
 * 試作（案1）。モーダルを開かず、タグ欄の中で検索・付与・作成を完結させる。
 * 空欄では最近使ったタグをチップで出し、打ち始めると候補行に切り替える。
 * 保留タグのチップは TagSection がすでに出しているので、ここでは出さない。
 */
export const TagPickerInlineCore = ({
  allTags,
  kind,
  onAddExisting,
  onCreatePending,
  onKindChange,
  onRemoveExisting,
  onRemovePending,
  pendingTags,
  selectedIds,
  showAttachedTags,
  sourceText,
}: TagPickerCoreProps) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [dismissed, setDismissed] = useState<ReadonlySet<string>>(new Set());
  const [kindTarget, setKindTarget] = useState<string | null>(null);
  const kindFieldId = useId();
  const candidateKindFieldId = useId();
  const searchErrorId = useId();

  const typed = query.trim();
  const normalized = normalizeTagName(query);
  const selectedIdSet = new Set(selectedIds);

  const {
    attachedTags,
    hasCandidates,
    hashtagExisting,
    hashtagNew,
    matches,
    mentioned,
    recent,
  } = tagGroupsOf({
    allTags,
    dismissed,
    normalized,
    pendingTags,
    selectedIdSet,
    selectedIds,
    sourceText: sourceText ?? "",
  });

  // 空欄では「1文字以上」のエラーを出さない。32文字超は保存時と同じ文言で止める。
  const nameError = typed === "" ? null : tagNameError(query);

  const pendingMatch = pendingTags.find(
    (tag) => normalizeTagName(tag.name) === normalized
  );

  const exists = [...allTags, ...pendingTags].some(
    (tag) => normalizeTagName(tag.name) === normalized
  );

  const canCreate = typed !== "" && nameError === null && !exists;

  const hasAttachedTags = attachedTags.length > 0 || pendingTags.length > 0;

  const emptyMessage =
    pendingMatch === undefined
      ? "一致するタグはありません"
      : `『${pendingMatch.name}』はすでに付いています`;

  const dismissMentioned = (name: string) => {
    setDismissed((prev) => new Set(prev).add(normalizeTagName(name)));
  };

  const create = () => {
    if (!canCreate) {
      return;
    }

    onCreatePending({ kind, name: tagDisplayName(query) });
    setQuery("");
    inputRef.current?.focus();
  };

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter は確定。完全一致する既存タグがあれば付与し、無ければ作成する。
    if (!isPlainEnter(event.nativeEvent)) {
      return;
    }

    event.preventDefault();

    const exact = allTags.find(
      (tag) =>
        normalizeTagName(tag.name) === normalized && !selectedIdSet.has(tag.id)
    );

    if (exact !== undefined && nameError === null) {
      onAddExisting(exact);
      setQuery("");
      inputRef.current?.focus();

      return;
    }

    // 完全一致が無ければ作る。作れるかどうかは create が見る。
    create();
  };

  return (
    <div className={inlineRoot}>
      <div className={searchSlot}>
        <SearchField
          aria-label="タグを検索・追加"
          onChange={setQuery}
          value={query}
        >
          <Input
            {...(nameError === null
              ? {}
              : { "aria-describedby": searchErrorId, "aria-invalid": true })}
            autoFocus
            className={field}
            onKeyDown={onSearchKeyDown}
            placeholder="タグを検索・追加"
            ref={inputRef}
          />
        </SearchField>
        {nameError === null ? null : (
          <span className={searchError} id={searchErrorId}>
            {nameError}
          </span>
        )}
      </div>

      {showAttachedTags === true ? (
        <AttachedTagsSection
          attachedTags={attachedTags}
          onRemoveExisting={onRemoveExisting}
          onRemovePending={onRemovePending}
          pendingTags={pendingTags}
        />
      ) : null}
      <div className={inlineScroll}>
        {typed === "" ? (
          <>
            {hasCandidates ? (
              <CandidatesSection
                candidateKindFieldId={candidateKindFieldId}
                hashtagExisting={hashtagExisting}
                hashtagNew={hashtagNew}
                kindTarget={kindTarget}
                mentioned={mentioned}
                onAddExisting={onAddExisting}
                onCreatePending={onCreatePending}
                onDismissMentioned={dismissMentioned}
                onKindChange={onKindChange}
                onKindTargetChange={setKindTarget}
              />
            ) : null}
            {recent.length === 0 &&
            (hasCandidates || hasAttachedTags) ? null : (
              <RecentTagsSection
                onAddExisting={onAddExisting}
                recent={recent}
              />
            )}
          </>
        ) : (
          <MatchesSection
            canCreate={canCreate}
            emptyMessage={emptyMessage}
            kind={kind}
            kindFieldId={kindFieldId}
            matches={matches}
            onAddExisting={onAddExisting}
            onCreate={create}
            onKindChange={onKindChange}
            onRemoveExisting={onRemoveExisting}
            query={query}
            selectedIdSet={selectedIdSet}
          />
        )}
      </div>
    </div>
  );
};
