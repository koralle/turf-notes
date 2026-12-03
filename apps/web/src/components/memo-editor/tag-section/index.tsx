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
  Autocomplete,
  Button as RacButton,
  Input,
  ListBox,
  ListBoxItem,
  Menu,
  MenuItem,
  Popover,
  SearchField,
  Select,
  SelectValue,
  useFilter,
} from "react-aria-components";
import { css, cx } from "styled-system/css";
import * as v from "valibot";

import { kindLabels } from "../../../lib/tag-kind";
import { tagsQuery } from "../../../rpc/queries";
import { InlineError } from "../../inline-error";
import { TagChip } from "../../tag-chip";
import type { PendingTag } from "../save";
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
} from "../styles";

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
  const { contains } = useFilter({ sensitivity: "base" });

  const tagList = tags.data ?? [];
  const selectedIdSet = new Set(selectedIds);
  const candidates = tagList.filter((tag) => !selectedIdSet.has(tag.id));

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
      {/* 入力は候補の絞り込みと新規作成の名前を兼ねる。 */}
      <Autocomplete filter={contains}>
        <SearchField
          aria-label="タグを検索"
          className={searchField}
          onChange={(value) => {
            setNewTagName(value);
            setNewTagError(null);
          }}
          value={newTagName}
        >
          <Input
            className={field}
            name="newTagName"
            placeholder="タグを検索、なければ作成"
          />
        </SearchField>
        {/* 何も打っていないときは候補を出さない。 */}
        {newTagName.trim() === "" ? null : (
          <Menu
            className={candidateMenu}
            items={candidates}
            renderEmptyState={() => (
              <div className={emptyCandidates}>一致するタグはありません</div>
            )}
          >
            {(tag) => (
              <MenuItem
                className={listItem}
                key={tag.id}
                onAction={() => {
                  onAdd(tag.id);
                  setNewTagName("");
                }}
                textValue={tag.name}
              >
                <TagChip tag={tag} />
              </MenuItem>
            )}
          </Menu>
        )}
      </Autocomplete>
      <div className={css({ display: "flex", gap: "4px", mt: "6px" })}>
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

/** 検索欄は一覧の直上に置く。 */
const searchField = css({ mt: "10px" });

const candidateMenu = css({
  display: "grid",
  gap: "2px",
  maxH: "180px",
  mt: "4px",
  outline: "none",
  overflowY: "auto",
});

const emptyCandidates = css({ color: "faint", fontSize: "11px", px: "2px" });

/** `field` は `w: 100%` なので、器の側で縮められるようにする。 */
const growCell = css({ flex: 1, minW: 0 });

const tagAddButton = css({
  color: "accent",
  cursor: "pointer",
  flexShrink: 0,
  fontSize: "12px",
  minH: { base: "44px", md: "auto" },
  px: { base: "4px", md: "0" },
});
