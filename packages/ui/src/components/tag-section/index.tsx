import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { defaultTagKind, tagIdOf } from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { Tag as TagIcon, X } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { Button, Tag, TagGroup, TagList } from "react-aria-components";
import type { Key } from "react-aria-components";
import { css, cx } from "styled-system/css";

import type { PendingTag } from "../../lib/draft";
import { tagDotOf } from "../../lib/tag-kind";
import { useMediaQuery } from "../../lib/use-media-query";
import type { MemoDraftErrors } from "../../lib/validation";
import { chipWrap, errorSpacing, label } from "../../styles";
import { InlineError } from "../inline-error";
import { tagChipClass, tagDotClass } from "../tag-chip/styles";
import type { TagPickerProps } from "../tag-picker/core";
import { TagPickerDialog } from "../tag-picker/dialog";
import { TagPickerSheet } from "../tag-picker/sheet";

/** チップと「＋ タグ」を同じ行に置く。付いているタグが無くてもボタンだけが残る。 */
const chipRow = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: "4px 6px",
});

const removeButton = css({
  color: "fgFaint",
  cursor: "pointer",
  fontSize: "10px",
  ml: "1px",
});

const pendingPrefix = "pending:";

interface TagSectionProps {
  errors: MemoDraftErrors;
  initialTags: TagSummary[];
  onAdd: (id: TagId) => void;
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
  /** チップの横のボタンの id。項目エラー時にここへフォーカスする。 */
  triggerId: string;
}

export const TagSection = ({
  errors,
  initialTags,
  onAdd,
  onCreatePending,
  onRemove,
  onRemovePending,
  pendingTags,
  renderPicker,
  selectedIds,
  triggerId,
}: TagSectionProps) => {
  const [kind, setKind] = useState<TagKind>(defaultTagKind);
  // 一覧から付けたタグはメモにもメモ案にも名前が無いので、チップを描くために覚えておく。
  const [addedTags, setAddedTags] = useState<TagSummary[]>([]);

  const isDesktop = useMediaQuery("(min-width: 768px)");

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
      <div className={chipRow}>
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
        {isDesktop ? (
          <TagPickerDialog triggerId={triggerId}>
            {renderPicker(picker)}
          </TagPickerDialog>
        ) : (
          <TagPickerSheet triggerId={triggerId}>
            {renderPicker(picker)}
          </TagPickerSheet>
        )}
      </div>
    </section>
  );
};
