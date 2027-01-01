import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { defaultTagKind, tagIdOf } from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { Tag as TagIcon, X } from "lucide-react";
import type { ReactNode } from "react";
import { memo, useState } from "react";
import { Button, Tag, TagGroup, TagList } from "react-aria-components";
import type { Key } from "react-aria-components";
import { css } from "styled-system/css";

import {
  addPendingTagIfNew,
  addTagId,
  removePendingTagAt,
  removeTagId,
} from "../../lib/draft";
import type { PendingTag } from "../../lib/draft";
import type { MemoDraftErrors } from "../../lib/validation";
import { chipWrap, errorSpacing, label } from "../../styles";
import { InlineError } from "../inline-error";
import { tagChipClassOf } from "../tag-chip/styles";
import { TagKindIcon } from "../tag-kind-icon";
import { TagPickerDialog } from "../tag-picker/dialog";
import type { TagPickerProps } from "../tag-picker/inline";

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
  color: "textTertiary",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "meta",
  justifyContent: "center",
  minH: "controlXs",
  minW: "controlXs",
  ml: "1px",
  _focusVisible: {
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "-hair",
  },
});

const pendingPrefix = "pending:";

interface ModalDraft {
  /** 一覧から付けたタグ。チップを描くために名前を覚えておく。 */
  addedTags: TagSummary[];
  pendingTags: PendingTag[];
  tagIds: TagId[];
}

interface TagSectionProps {
  errors: MemoDraftErrors;
  initialTags: TagSummary[];
  /** モーダルで追加したタグの表示情報を親へ知らせる（要約チップの表示に使う）。 */
  onKnownTagsChange?: ((tags: TagSummary[]) => void) | undefined;
  /** モーダルの下書きを「完了」で確定するときに、タグ一式をまとめて適用する。 */
  onApplyTags: (next: { pendingTags: PendingTag[]; tagIds: TagId[] }) => void;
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
  onApplyTags,
  onKnownTagsChange,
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

  // モーダルを閉じている間も同じ形で持つ（開くたびに開いた時点の値へ戻す）。
  const [modalDraft, setModalDraft] = useState<ModalDraft>({
    addedTags: [],
    pendingTags: [...pendingTags],
    tagIds: [...selectedIds],
  });

  const knownTags = [
    ...new Map(
      [...initialTags, ...addedTags].map((tag) => [tag.id, tag])
    ).values(),
  ];

  const selectedIdSet = new Set(selectedIds);
  const selectedTags = knownTags.filter((tag) => selectedIdSet.has(tag.id));

  const beginModalDraft = () => {
    setModalDraft({
      addedTags: [],
      pendingTags: [...pendingTags],
      tagIds: [...selectedIds],
    });
  };

  const commitModalDraft = () => {
    onApplyTags({
      pendingTags: modalDraft.pendingTags,
      tagIds: modalDraft.tagIds,
    });

    // 同じ id は knownTags の Map が畳むので、ここでは足すだけでよい。
    const nextAddedTags = [
      ...new Map(
        [...addedTags, ...modalDraft.addedTags].map((tag) => [tag.id, tag])
      ).values(),
    ];

    setAddedTags(nextAddedTags);
    onKnownTagsChange?.(nextAddedTags);
    beginModalDraft();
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

  // モーダルの中身は常に下書きを見る。付け外しは「完了」まで外へ出さない。
  const modalPicker: TagPickerProps = {
    kind,
    onAddExisting: (tag) => {
      setModalDraft((prev) => ({
        ...prev,
        addedTags: prev.addedTags.some((current) => current.id === tag.id)
          ? prev.addedTags
          : [...prev.addedTags, tag],
        tagIds: addTagId(prev.tagIds, tag.id),
      }));
    },
    onCreatePending: (tag) => {
      setModalDraft((prev) => ({
        ...prev,
        pendingTags: addPendingTagIfNew(prev.pendingTags, tag),
      }));
    },
    onKindChange: setKind,
    onRemoveExisting: (id) => {
      setModalDraft((prev) => ({
        ...prev,
        tagIds: removeTagId(prev.tagIds, id),
      }));
    },
    onRemovePending: (index) => {
      setModalDraft((prev) => ({
        ...prev,
        pendingTags: removePendingTagAt(prev.pendingTags, index),
      }));
    },
    pendingTags: modalDraft.pendingTags,
    selectedIds: modalDraft.tagIds,
    showAttachedTags: true,
    sourceText,
  };

  // 画面サイズによらない中央Dialog。付け外しは「完了」まで下書きに留める。
  const pickerTrigger = (
    <TagPickerDialog
      isOpen={modalOpen}
      onDone={commitModalDraft}
      onOpenChange={(open) => {
        setModalOpen(open);

        // 開くたびに、その時点の選択から下書きを作り直す（前回の途中を持ち越さない）。
        if (open) {
          beginModalDraft();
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
                {/* 種類は色だけでは伝わらない（1.4.1）ので、アイコンと読み上げ用の名前を添える。 */}
                <TagKindIcon kind={tag.kind} />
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
                {/* 種類は色だけでは伝わらない（1.4.1）ので、アイコンと読み上げ用の名前を添える。 */}
                <TagKindIcon kind={tag.kind} />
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
