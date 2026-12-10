import { Check, Plus } from "@lucide/solid";
import type { TagSummary } from "@turf-notes/api-contract/schemas";
import {
  defaultTagKind,
  normalizeTagName,
  tagDisplayName,
  tagKinds,
} from "@turf-notes/domain";
import type { TagId, TagKind } from "@turf-notes/domain";
import { createSignal, For, Show } from "solid-js";
import { cx } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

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

const checkboxInput = visuallyHidden();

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
 * タグの検索・追加・新規作成の見た目と操作。Popover と Sheet はこれを包むだけにして、
 * 見た目と操作を 1 つに保つ。一覧は props で受け取り、取得は器が持つ。
 */
export interface TagPickerCoreProps extends TagPickerProps {
  /** 一覧。取得は器（アプリ側）が持つので、中核は props だけで描ける。 */
  allTags: TagSummary[];
}

export const TagPickerCore = (props: TagPickerCoreProps) => {
  const [query, setQuery] = createSignal("");
  let inputRef: HTMLInputElement | undefined;

  // 検索欄の値は getter で渡す（属性で渡すと Solid が「未設定のとき」の分岐を足し、
  // 常に文字列の query ではその分岐が通らないため）。
  const queryProps = {
    get value() {
      return query();
    },
  };

  const typed = () => query().trim();
  const normalized = () => normalizeTagName(query());
  const selectedIdSet = () => new Set(props.selectedIds);

  // 空欄では「1文字以上」のエラーを出さない。32文字超は保存時と同じ文言で止める。
  const nameError = () => (typed() === "" ? null : tagNameError(query()));

  const matches = () =>
    props.allTags
      .filter(
        (tag) =>
          normalized() === "" ||
          normalizeTagName(tag.name).includes(normalized())
      )
      // 付いているものを上に集める。toSorted は安定なので、同じ順位では一覧の順を保つ。
      .toSorted(
        (a, b) =>
          Number(selectedIdSet().has(b.id)) - Number(selectedIdSet().has(a.id))
      );

  const exists = () =>
    [...props.allTags, ...props.pendingTags].some(
      (tag) => normalizeTagName(tag.name) === normalized()
    );

  const canCreate = () => typed() !== "" && nameError() === null && !exists();

  const create = () => {
    /* v8 ignore if -- @preserve 作成ボタンと検索欄の Enter は canCreate で gate 済みのため到達しない */
    if (!canCreate()) {
      return;
    }

    props.onCreatePending({ kind: props.kind, name: tagDisplayName(query()) });
    setQuery("");
    inputRef?.focus();
  };

  return (
    <div class={root}>
      <div class={searchSlot}>
        <label class={checkboxInput} for="tag-picker-search">
          タグを検索
        </label>
        <input
          {...queryProps}
          class={field}
          id="tag-picker-search"
          onInput={(event) => {
            setQuery(event.currentTarget.value);
          }}
          onKeyDown={(event) => {
            // 検索欄の Enter は新規作成に使う（メモの保存は明示的な操作のまま。FR-M2）。
            if (isPlainEnter(event) && canCreate()) {
              event.preventDefault();
              create();
            }
          }}
          placeholder="タグを検索"
          ref={(element) => {
            inputRef = element;
          }}
          // 開いたらすぐ打てるようにする（Dialog は本体にフォーカスするため）。
          autofocus
          type="search"
        />
        <Show when={nameError()}>
          {(message) => <span class={searchError}>{message()}</span>}
        </Show>
      </div>

      <Show when={canCreate()}>
        <div class={createRow}>
          <button class={createButton} onClick={create} type="button">
            <Plus aria-hidden="true" size={12} />
            <span class={createLabel}>『{tagDisplayName(query())}』を作成</span>
          </button>
          {/* 種類は普段触らないので、行の中に小さく置く。 */}
          <div class={kindSlot}>
            <SelectField
              id="tag-picker-kind"
              label="種類"
              onChange={(value) => {
                const next = tagKinds.find((candidate) => candidate === value);

                /* v8 ignore else -- @preserve 選択肢は tagKinds から作るので、当たらない値は来ない */
                if (next !== undefined) {
                  props.onKindChange(next);
                }
              }}
              options={tagKindOptions}
              placeholder={kindLabels[defaultTagKind]}
              value={props.kind}
            />
          </div>
        </div>
      </Show>

      <div class={list}>
        <For each={props.pendingTags}>
          {(tag, index) => (
            <label class={row}>
              {/* 保留タグは常に選択済みなので、チェックの有無で分岐しない。 */}
              <input
                checked
                class={checkboxInput}
                onChange={() => {
                  props.onRemovePending(index());
                }}
                type="checkbox"
              />
              <span class={cx(box, boxChecked)}>
                <Check aria-hidden="true" size={12} />
              </span>
              <TagKindIcon kind={tag.kind} />
              <span class={nameClass}>{tag.name}</span>
            </label>
          )}
        </For>
        <For each={matches()}>
          {(tag) => (
            <label class={row}>
              <input
                checked={selectedIdSet().has(tag.id)}
                class={checkboxInput}
                onChange={(event) => {
                  if (event.currentTarget.checked) {
                    props.onAddExisting(tag);
                  } else {
                    props.onRemoveExisting(tag.id);
                  }
                }}
                type="checkbox"
                value={String(tag.id)}
              />
              <span class={cx(box, selectedIdSet().has(tag.id) && boxChecked)}>
                {selectedIdSet().has(tag.id) ? (
                  <Check aria-hidden="true" size={12} />
                ) : null}
              </span>
              <TagKindIcon kind={tag.kind} />
              <span class={nameClass}>{tag.name}</span>
            </label>
          )}
        </For>
        {props.allTags.length === 0 && props.pendingTags.length === 0 ? (
          <span class={empty}>タグはまだありません</span>
        ) : null}
      </div>
    </div>
  );
};
