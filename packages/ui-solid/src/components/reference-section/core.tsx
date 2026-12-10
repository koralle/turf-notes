import { ArrowRight, Link2, Plus, X } from "@lucide/solid";
import type { MemoRef, MemoSummary } from "@turf-notes/api-contract/schemas";
import { For } from "solid-js";
import { css } from "styled-system/css";

import { preventSubmitOnEnter } from "../../lib/draft";
import type { MemoDraftErrors } from "../../lib/validation";
import { errorSpacing, field, hiddenLabel, label } from "../../styles";
import { InlineError } from "../inline-error";

const block = css({ display: "block" });

const list = css({ display: "flex", flexDirection: "column" });

const refItem = css({
  alignItems: "center",
  borderBottomColor: "line",
  borderBottomStyle: "solid",
  borderBottomWidth: { base: "1px", md: "0" },
  display: "flex",
  fontSize: "12px",
  gap: "6px",
  minH: { base: "42px", md: "auto" },
});

const refArrow = css({ color: "faint", flexShrink: 0 });

const refName = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const refRemove = css({
  alignItems: "center",
  color: "faint",
  cursor: "pointer",
  display: "flex",
  h: { base: "44px", md: "auto" },
  justifyContent: "center",
  w: { base: "32px", md: "auto" },
});

const actionLink = css({
  alignItems: "center",
  gap: "4px",
  color: "muted",
  cursor: "pointer",
  display: "flex",
  fontSize: { base: "13px", md: "11.5px" },
  minH: { base: "40px", md: "auto" },
  mt: "8px",
  textAlign: "left",
  textDecoration: "underline",
  w: "100%",
});

export interface ReferenceSectionCoreProps {
  /** 参照の候補。検索は器が持つので、殻は props だけで描ける。 */
  candidates: Pick<MemoSummary, "id" | "heading">[];
  errors: MemoDraftErrors;
  inputId: string;
  links: MemoRef[];
  memoId: string | undefined;
  onAdd: (link: MemoRef) => void;
  onQueryChange: (value: string) => void;
  onRemove: (id: MemoRef["id"]) => void;
  query: string;
}

/**
 * 参照の一覧と検索欄。候補は props で受け取り、取得と debounce は器が持つ。
 */
export const ReferenceSectionCore = (props: ReferenceSectionCoreProps) => {
  // 検索欄の値は getter で渡す（属性で渡すと Solid が「未設定のとき」の分岐を足し、
  // 常に文字列の query ではその分岐が通らないため）。
  const queryProps = {
    get value() {
      return props.query;
    },
  };

  const candidateLinks = () =>
    props.candidates
      .filter(
        (item) =>
          item.id !== props.memoId &&
          !props.links.some((link) => link.id === item.id)
      )
      .slice(0, 5);

  return (
    <section>
      <div class={label}>
        <Link2 aria-hidden="true" size={12} />
        参照
      </div>
      {props.errors.links === undefined ? null : (
        <InlineError class={errorSpacing} id={`${props.inputId}-error`}>
          {props.errors.links}
        </InlineError>
      )}
      <div class={list}>
        <For each={props.links}>
          {(link) => (
            <div class={refItem}>
              <ArrowRight aria-hidden="true" class={refArrow} size={12} />
              <span class={refName}>{link.heading}</span>
              <button
                aria-label={`${link.heading} を外す`}
                class={refRemove}
                onClick={() => {
                  props.onRemove(link.id);
                }}
                type="button"
              >
                <X aria-hidden="true" size={12} />
              </button>
            </div>
          )}
        </For>
      </div>
      <div class={block}>
        <label class={hiddenLabel} for={props.inputId}>
          参照するメモを検索
        </label>
        <input
          {...queryProps}
          aria-describedby={
            props.errors.links === undefined
              ? undefined
              : `${props.inputId}-error`
          }
          aria-invalid={props.errors.links === undefined ? undefined : "true"}
          class={field}
          id={props.inputId}
          onInput={(event) => {
            props.onQueryChange(event.currentTarget.value);
          }}
          onKeyDown={preventSubmitOnEnter}
          placeholder="メモを検索して参照を追加"
          type="search"
        />
      </div>
      <For each={candidateLinks()}>
        {(item) => (
          <button
            class={actionLink}
            onClick={() => {
              props.onAdd({ heading: item.heading, id: item.id });
              props.onQueryChange("");
            }}
            type="button"
          >
            <Plus aria-hidden="true" size={12} />
            {item.heading}
          </button>
        )}
      </For>
    </section>
  );
};
