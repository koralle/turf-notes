import { useQuery } from "@tanstack/react-query";
import type { MemoRef } from "@turf-notes/api-contract/schemas";
import { ArrowRight, Link2, Plus, X } from "lucide-react";
import { useState } from "react";
import { Button, Input, Label, SearchField } from "react-aria-components";
import { css } from "styled-system/css";

import { InlineError } from "../../../../../components/inline-error";
import { useDebouncedValue } from "../../../../../hooks/use-debounced-value";
import { memoRefSearchQuery } from "../../../../../rpc/queries";
import { preventSubmitOnEnter } from "../../lib/draft";
import type { MemoDraftErrors } from "../../lib/validation";
import { errorSpacing, field, hiddenLabel, label } from "../../styles";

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

export const ReferenceSection = ({
  errors,
  inputId,
  links,
  memoId,
  onAdd,
  onRemove,
}: {
  errors: MemoDraftErrors;
  inputId: string;
  links: MemoRef[];
  memoId: string | undefined;
  onAdd: (link: MemoRef) => void;
  onRemove: (id: MemoRef["id"]) => void;
}) => {
  const [refQuery, setRefQuery] = useState("");
  const refSearch = useDebouncedValue(refQuery);

  const refCandidates = useQuery(memoRefSearchQuery(refSearch.trim()));

  return (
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
        onChange={setRefQuery}
        value={refQuery}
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
      {(refCandidates.data?.items ?? [])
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
              setRefQuery("");
            }}
          >
            <Plus aria-hidden="true" size={12} />
            {item.heading}
          </Button>
        ))}
    </section>
  );
};
