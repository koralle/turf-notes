import type { MemoRef, MemoSummary } from "@turf-notes/api-contract/schemas";
import { ArrowRight, Link2, Plus, X } from "lucide-react";
import type { ReactNode } from "react";
import { memo } from "react";
import { Button, Input, Label, SearchField } from "react-aria-components";
import { css } from "styled-system/css";

import { preventSubmitOnEnter } from "../../lib/draft";
import type { MemoDraftErrors } from "../../lib/validation";
import { errorSpacing, field, hiddenLabel, label } from "../../styles";
import { InlineError } from "../inline-error";

const block = css({ display: "block" });

const list = css({ display: "flex", flexDirection: "column" });

const refItem = css({
  alignItems: "center",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: { base: "1px", md: "0" },
  display: "flex",
  fontSize: "meta",
  gap: "sm",
  // oxlint-disable-next-line panda-ui/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  minH: { base: "42px", md: "auto" },
});

const refArrow = css({ color: "textTertiary", flexShrink: 0 });

const refName = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const refRemove = css({
  alignItems: "center",
  color: "textTertiary",
  cursor: "pointer",
  display: "flex",
  h: { base: "touchTarget", md: "controlXs" },
  justifyContent: "center",
  w: { base: "controlMd", md: "controlXs" },
  // タッチ端末では最小 44px を保つ。
  _pointerCoarse: { minH: "touchTarget", minW: "touchTarget" },
});

const actionLink = css({
  alignItems: "center",
  gap: "xs",
  color: "textSecondary",
  cursor: "pointer",
  display: "flex",
  fontSize: "ui",
  // oxlint-disable-next-line panda-ui/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  minH: { base: "40px", md: "auto" },
  mt: "md",
  textAlign: "start",
  textDecoration: "underline",
  w: "full",
});

export interface ReferenceSectionCoreProps {
  /** 参照の候補一覧。取得と待ちは器が持ち、殻は受け取った要素を並べるだけ。 */
  candidateList: ReactNode;
  errors: MemoDraftErrors;
  inputId: string;
  links: MemoRef[];
  onQueryChange: (value: string) => void;
  onRemove: (id: MemoRef["id"]) => void;
  query: string;
}

/**
 * 参照の一覧と検索欄。候補は要素で受け取り、取得と debounce は器が持つ。
 */
const ReferenceSectionCoreBase = ({
  candidateList,
  errors,
  inputId,
  links,
  onQueryChange,
  onRemove,
  query,
}: ReferenceSectionCoreProps) => (
  <section>
    <div className={label}>
      <Link2 aria-hidden="true" size={12} />
      参照
    </div>
    {errors.links === undefined ? null : (
      <InlineError className={errorSpacing} id={`${inputId}-error`}>
        {errors.links}
      </InlineError>
    )}
    <div className={list}>
      {links.map((link) => (
        <div className={refItem} key={link.id}>
          <ArrowRight aria-hidden="true" className={refArrow} size={12} />
          <span className={refName}>{link.heading}</span>
          <Button
            aria-label={`${link.heading} を外す`}
            className={refRemove}
            onPress={() => {
              onRemove(link.id);
            }}
          >
            <X aria-hidden="true" size={12} />
          </Button>
        </div>
      ))}
    </div>
    <SearchField
      className={block}
      id={inputId}
      onChange={onQueryChange}
      value={query}
    >
      <Label className={hiddenLabel}>参照するメモを検索</Label>
      <Input
        aria-describedby={
          errors.links === undefined ? undefined : `${inputId}-error`
        }
        aria-invalid={errors.links === undefined ? undefined : true}
        className={field}
        onKeyDown={preventSubmitOnEnter}
        placeholder="メモを検索して参照を追加"
      />
    </SearchField>
    {candidateList}
  </section>
);

export const ReferenceSectionCore = memo(ReferenceSectionCoreBase);

ReferenceSectionCore.displayName = "ReferenceSectionCore";

export interface ReferenceCandidateListProps {
  candidates: Pick<MemoSummary, "id" | "heading">[];
  links: MemoRef[];
  memoId: string | undefined;
  onAdd: (link: MemoRef) => void;
  onQueryChange: (value: string) => void;
}

/** 参照の候補。自分自身と参照済みを除き、5 件まで出す。 */
export const ReferenceCandidateList = ({
  candidates,
  links,
  memoId,
  onAdd,
  onQueryChange,
}: ReferenceCandidateListProps) => (
  <>
    {candidates
      .filter(
        (item) =>
          item.id !== memoId && !links.some((link) => link.id === item.id)
      )
      .slice(0, 5)
      .map((item) => (
        <Button
          className={actionLink}
          key={item.id}
          onPress={() => {
            onAdd({ heading: item.heading, id: item.id });
            onQueryChange("");
          }}
        >
          <Plus aria-hidden="true" size={12} />
          {item.heading}
        </Button>
      ))}
  </>
);

ReferenceCandidateList.displayName = "ReferenceCandidateList";
