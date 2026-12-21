import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { defaultTagKind, normalizeTagName, tagIdOf } from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { Tag as TagIcon, X } from "lucide-react";
import type { ReactNode } from "react";
import { memo, useState } from "react";
import { Button, Tag, TagGroup, TagList } from "react-aria-components";
import type { Key } from "react-aria-components";
import { css, cx } from "styled-system/css";

import {
  addPendingTagIfNew,
  addTagId,
  removePendingTagAt,
  removeTagId,
} from "../../lib/draft";
import type { PendingTag } from "../../lib/draft";
import { tagDotOf } from "../../lib/tag-kind";
import type { MemoDraftErrors } from "../../lib/validation";
import { chipWrap, errorSpacing, label } from "../../styles";
import { InlineError } from "../inline-error";
import { tagChipClassOf, tagDotClass } from "../tag-chip/styles";
import type { TagPickerProps } from "../tag-picker/core";
import { TagPickerDialog } from "../tag-picker/dialog";

/** チップと「＋ タグ」を同じ行に置く。付いているタグが無くてもボタンだけが残る。 */
const chipRow = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  rowGap: "md",
  columnGap: "sm",
});

const removeButton = css({
  alignItems: "center",
  color: "fgFaint",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "10px",
  justifyContent: "center",
  minH: "24px",
  minW: "24px",
  ml: "1px",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "accent",
    outlineOffset: "-2px",
  },
});

const pendingPrefix = "pending:";

const pendingKey = (tag: PendingTag) =>
  `${tag.kind}:${normalizeTagName(tag.name)}`;

interface TagSectionProps {
  errors: MemoDraftErrors;
  initialTags: TagSummary[];
  onAdd: (id: TagId) => void;
  /**
   * モーダルの下書きを「完了」で確定するときに、タグ一式をまとめて適用する。
   * 省略時は差分で適用する。
   */
  onApplyTags?:
    | ((next: { pendingTags: PendingTag[]; tagIds: TagId[] }) => void)
    | undefined;
  onCreatePending: (tag: PendingTag) => void;
  onRemove: (id: TagId) => void;
  onRemovePending: (index: number) => void;
  pendingTags: PendingTag[];
  /**
   * タグ追加の中身を描く関数。一覧を取りに行く器はアプリ側にあるので、
   * Dialog / Sheet の殻だけをここに置き、中身は差し込んでもらう。
   */
  renderPicker: (props: TagPickerProps) => ReactNode;
  selectedIds: TagId[];
  /** 本文・タイトルの原文。候補サジェストに使う。 */
  sourceText?: string;
  /** チップの横のボタンの id。項目エラー時にここへフォーカスする。 */
  triggerId: string;
}

const TagSectionBase = ({
  errors,
  initialTags,
  onAdd,
  onApplyTags,
  onCreatePending,
  onRemove,
  onRemovePending,
  pendingTags,
  renderPicker,
  selectedIds,
  sourceText,
  triggerId,
}: TagSectionProps) => {
  const [kind, setKind] = useState<TagKind>(defaultTagKind);
  // 一覧から付けたタグはメモにもメモ案にも名前が無いので、チップを描くために覚えておく。
  const [addedTags, setAddedTags] = useState<TagSummary[]>([]);

  // モーダル内の下書き。開いた時点の選択をコピーし、「完了」でだけ外へ確定する。
  const [modalOpen, setModalOpen] = useState(false);

  const [modalDraft, setModalDraft] = useState<{
    addedTags: TagSummary[];
    pendingTags: PendingTag[];
    tagIds: TagId[];
  } | null>(null);

  const knownTags = [
    ...new Map(
      [...initialTags, ...addedTags].map((tag) => [tag.id, tag])
    ).values(),
  ];

  const selectedIdSet = new Set(selectedIds);
  const selectedTags = knownTags.filter((tag) => selectedIdSet.has(tag.id));

  const addExisting = (tag: TagSummary) => {
    onAdd(tag.id);
    setAddedTags((prev) =>
      prev.some((added) => added.id === tag.id) ? prev : [...prev, tag]
    );
  };

  const beginModalDraft = () => {
    setModalDraft({
      addedTags: [],
      pendingTags: [...pendingTags],
      tagIds: [...selectedIds],
    });
  };

  const commitModalDraft = () => {
    if (modalDraft === null) {
      return;
    }

    if (onApplyTags === undefined) {
      for (const id of modalDraft.tagIds) {
        if (!selectedIds.includes(id)) {
          onAdd(id);
        }
      }

      for (const id of selectedIds) {
        if (!modalDraft.tagIds.includes(id)) {
          onRemove(id);
        }
      }

      for (const tag of modalDraft.pendingTags) {
        if (
          !pendingTags.some(
            (current) => pendingKey(current) === pendingKey(tag)
          )
        ) {
          onCreatePending(tag);
        }
      }

      for (const [index, tag] of [...pendingTags.entries()].toReversed()) {
        if (
          !modalDraft.pendingTags.some(
            (next) => pendingKey(next) === pendingKey(tag)
          )
        ) {
          onRemovePending(index);
        }
      }
    } else {
      onApplyTags({
        pendingTags: modalDraft.pendingTags,
        tagIds: modalDraft.tagIds,
      });
    }

    setAddedTags((prev) => [
      ...prev,
      ...modalDraft.addedTags.filter(
        (tag) => !prev.some((current) => current.id === tag.id)
      ),
    ]);
    setModalDraft(null);
  };

  const removeChips = (keys: Set<Key>) => {
    for (const key of keys) {
      const raw = String(key);

      if (raw.startsWith(pendingPrefix)) {
        onRemovePending(Number(raw.slice(pendingPrefix.length)));
        continue;
      }

      const id = tagIdOf(raw);

      /* v8 ignore else -- @preserve 保留タグの key は手前で処理済みで、残りは必ずタグの id */
      if (id !== null) {
        onRemove(id);
      }
    }
  };

  const picker: TagPickerProps = {
    kind,
    onAddExisting: addExisting,
    onCreatePending,
    onKindChange: setKind,
    onRemoveExisting: onRemove,
    onRemovePending,
    pendingTags,
    selectedIds,
    showAttachedTags: true,
    sourceText,
  };

  const modalPicker: TagPickerProps =
    modalDraft === null
      ? picker
      : {
          ...picker,
          onAddExisting: (tag) => {
            setModalDraft((prev) => {
              if (prev === null) {
                return prev;
              }

              return {
                ...prev,
                addedTags: prev.addedTags.some(
                  (current) => current.id === tag.id
                )
                  ? prev.addedTags
                  : [...prev.addedTags, tag],
                tagIds: addTagId(prev.tagIds, tag.id),
              };
            });
          },
          onCreatePending: (tag) => {
            setModalDraft((prev) => {
              if (prev === null) {
                return prev;
              }

              return {
                ...prev,
                pendingTags: addPendingTagIfNew(prev.pendingTags, tag),
              };
            });
          },
          onRemoveExisting: (id) => {
            setModalDraft((prev) => {
              if (prev === null) {
                return prev;
              }

              return { ...prev, tagIds: removeTagId(prev.tagIds, id) };
            });
          },
          onRemovePending: (index) => {
            setModalDraft((prev) => {
              if (prev === null) {
                return prev;
              }

              return {
                ...prev,
                pendingTags: removePendingTagAt(prev.pendingTags, index),
              };
            });
          },
          pendingTags: modalDraft.pendingTags,
          selectedIds: modalDraft.tagIds,
        };

  // 画面サイズによらない中央Dialog。付け外しは「完了」まで下書きに留める。
  const pickerTrigger = (
    <TagPickerDialog
      isOpen={modalOpen}
      onDone={commitModalDraft}
      onOpenChange={(open) => {
        setModalOpen(open);

        if (open) {
          beginModalDraft();
        } else {
          setModalDraft(null);
        }
      }}
      triggerId={triggerId}
    >
      {renderPicker(modalPicker)}
    </TagPickerDialog>
  );

  return (
    <section>
      <div className={label}>
        <TagIcon aria-hidden="true" size={12} />
        タグ
      </div>
      {errors.tags === undefined ? null : (
        <InlineError className={errorSpacing}>{errors.tags}</InlineError>
      )}
      <div className={chipRow}>
        <TagGroup aria-label="タグ" onRemove={removeChips}>
          <TagList className={chipWrap}>
            {pendingTags.map((tag, index) => (
              <Tag
                className={tagChipClassOf[tag.kind]}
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
                className={tagChipClassOf[tag.kind]}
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
        {pickerTrigger}
      </div>
    </section>
  );
};

export const TagSection = memo(TagSectionBase);

TagSection.displayName = "TagSection";
