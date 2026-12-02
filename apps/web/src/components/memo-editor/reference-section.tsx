import { useQuery } from "@tanstack/react-query";
import type { MemoRef } from "@turf-notes/api-contract/schemas";
import { useState } from "react";
import { css } from "styled-system/css";

import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { memoRefSearchQuery } from "../../rpc/queries";
import { actionLink, field, label } from "./styles";

/** 参照するメモの検索と選択。選択済みの参照は保存に使うので親が持つ。 */
export const ReferenceSection = ({
  links,
  memoId,
  onAdd,
  onRemove,
}: {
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
      <div className={label}>参照</div>
      <div className={css({ display: "flex", flexDirection: "column" })}>
        {links.map((link) => (
          <div className={refItem} key={link.id}>
            <span className={refArrow}>→</span>
            <span className={refName}>{link.heading}</span>
            <button
              aria-label={`${link.heading} を外す`}
              className={refRemove}
              onClick={() => {
                onRemove(link.id);
              }}
              type="button"
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <input
        aria-label="参照するメモを検索"
        name="refQuery"
        className={field}
        onChange={(event) => {
          setRefQuery(event.target.value);
        }}
        placeholder="メモを検索して参照を追加"
        value={refQuery}
      />
      {(refCandidates.data?.items ?? [])
        .filter(
          (item) =>
            item.id !== memoId && !links.some((link) => link.id === item.id)
        )
        .slice(0, 5)
        .map((item) => (
          <button
            className={actionLink}
            key={item.id}
            onClick={() => {
              onAdd({ heading: item.heading, id: item.id });
              setRefQuery("");
            }}
            type="button"
          >
            ＋ {item.heading}
          </button>
        ))}
    </section>
  );
};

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

const refArrow = css({ color: "faint", fontSize: "10.5px" });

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
