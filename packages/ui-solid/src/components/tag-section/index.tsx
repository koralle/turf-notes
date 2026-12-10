import { Tag as TagIcon, X } from "@lucide/solid";
import type { JSX } from "@solidjs/web";
import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { defaultTagKind, tagIdOf } from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { createSignal, For } from "solid-js";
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
  color: "faint",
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
  renderPicker: (props: TagPickerProps) => JSX.Element;
  selectedIds: TagId[];
  /** チップの横のボタンの id。項目エラー時にここへフォーカスする。 */
  triggerId: string;
}

export const TagSection = (props: TagSectionProps) => {
  const [kind, setKind] = createSignal<TagKind>(defaultTagKind);
  // 種類の変更は Setter の戻り値を使わないので、void を返す callback として渡す。
  // oxlint-disable-next-line typescript/strict-void-return -- Setter の戻り値は捨てる
  const changeKind: (next: TagKind) => void = setKind;
  // 一覧から付けたタグはメモにもメモ案にも名前が無いので、チップを描くために覚えておく。
  const [addedTags, setAddedTags] = createSignal<TagSummary[]>([]);

  const isDesktop = useMediaQuery("(min-width: 768px)");

  const knownTags = () => [
    ...new Map(
      [...props.initialTags, ...addedTags()].map((tag) => [tag.id, tag])
    ).values(),
  ];

  const selectedIdSet = () => new Set(props.selectedIds);

  const selectedTags = () =>
    knownTags().filter((tag) => selectedIdSet().has(tag.id));

  const addExisting = (tag: TagSummary) => {
    props.onAdd(tag.id);
    setAddedTags((prev) =>
      prev.some((added) => added.id === tag.id) ? prev : [...prev, tag]
    );
  };

  const removeChip = (key: string) => {
    if (key.startsWith(pendingPrefix)) {
      props.onRemovePending(Number(key.slice(pendingPrefix.length)));

      return;
    }

    const id = tagIdOf(key);

    /* v8 ignore else -- @preserve 保留タグの key は手前で処理済みで、残りは必ずタグの id */
    if (id !== null) {
      props.onRemove(id);
    }
  };

  const picker = (): TagPickerProps => ({
    kind: kind(),
    onAddExisting: addExisting,
    onCreatePending: props.onCreatePending,
    onKindChange: changeKind,
    onRemoveExisting: props.onRemove,
    onRemovePending: props.onRemovePending,
    pendingTags: props.pendingTags,
    selectedIds: props.selectedIds,
  });

  return (
    <section>
      <div class={label}>
        <TagIcon aria-hidden="true" size={12} />
        タグ
      </div>
      {props.errors.tags === undefined ? null : (
        <InlineError class={errorSpacing}>{props.errors.tags}</InlineError>
      )}
      <div class={chipRow} role="group" aria-label="タグ">
        <div class={chipWrap}>
          <For each={props.pendingTags}>
            {(tag, index) => (
              <span class={tagChipClass}>
                <span class={cx(tagDotClass, tagDotOf[tag.kind])} />
                {tag.name}
                <button
                  aria-label={`${tag.name} を外す`}
                  class={removeButton}
                  onClick={() => {
                    removeChip(`${pendingPrefix}${index()}`);
                  }}
                  type="button"
                >
                  <X aria-hidden="true" size={10} />
                </button>
              </span>
            )}
          </For>
          <For each={selectedTags()}>
            {(tag) => (
              <span class={tagChipClass}>
                <span class={cx(tagDotClass, tagDotOf[tag.kind])} />
                {tag.name}
                <button
                  aria-label={`${tag.name} を外す`}
                  class={removeButton}
                  onClick={() => {
                    removeChip(String(tag.id));
                  }}
                  type="button"
                >
                  <X aria-hidden="true" size={10} />
                </button>
              </span>
            )}
          </For>
        </div>
        {isDesktop() ? (
          <TagPickerDialog triggerId={props.triggerId}>
            {props.renderPicker(picker())}
          </TagPickerDialog>
        ) : (
          <TagPickerSheet triggerId={props.triggerId}>
            {props.renderPicker(picker())}
          </TagPickerSheet>
        )}
      </div>
    </section>
  );
};
