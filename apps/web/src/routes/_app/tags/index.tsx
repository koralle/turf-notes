import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { tagKinds } from "@turf-notes/domain";
import { EmptyState, kindLabels, tagDotOf } from "@turf-notes/ui";
import { Tag } from "lucide-react";
import { css } from "styled-system/css";

import { QueryBoundary } from "../../../components/query-boundary";
import { tagsQuery } from "../../../rpc/queries";

export const Route = createFileRoute("/_app/tags/")({
  component: TagsPage,
});

const wrap = css({
  maxW: "720px",
  pb: "32px",
  pt: { base: "16px", md: "20px" },
  px: { base: "18px", md: "32px" },
  w: "100%",
});

const title = css({
  fontSize: { base: "17px", md: "19px" },
  m: 0,
  textStyle: "heading",
});

const group = css({ mt: "16px" });

const groupLabel = css({
  color: "fgFaint",
  fontSize: "10.5px",
  mb: "2px",
  pl: "2px",
  textStyle: "heading",
});

const row = css({
  alignItems: "center",
  borderBottomColor: "border",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  color: "fg",
  display: "flex",
  fontSize: "14px",
  gap: "9px",
  minH: "46px",
  textDecoration: "none",
});

const dot = css({
  borderRadius: "999px",
  flex: "0 0 6px",
  h: "6px",
  w: "6px",
});

const name = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const count = css({
  color: "fgFaint",
  fontSize: "12px",
  fontVariantNumeric: "tabular-nums",
});

function TagsPage() {
  return (
    <div className={wrap}>
      <h1 className={title}>タグ</h1>
      <QueryBoundary>
        <TagGroups />
      </QueryBoundary>
    </div>
  );
}

const TagGroups = () => {
  // `/_app` の loader が温めている。ここは読むだけ。
  const tags = useSuspenseQuery(tagsQuery);

  const all = tags.data;

  return all.length === 0 ? (
    <EmptyState icon={<Tag size={28} />}>
      タグはまだありません。メモを作るときにタグを付けられます。
    </EmptyState>
  ) : (
    tagKinds.map((kind) => {
      const groupTags = all.filter((tag) => tag.kind === kind);

      if (groupTags.length === 0) {
        return null;
      }

      return (
        <section className={group} key={kind}>
          <h2 className={groupLabel}>{kindLabels[kind]}</h2>
          {groupTags.map((tag) => (
            <Link
              className={row}
              key={tag.id}
              params={{ tagId: String(tag.id) }}
              to="/tags/$tagId"
            >
              <span className={`${dot} ${tagDotOf[kind]}`} />
              <span className={name}>{tag.name}</span>
              <span className={count}>{tag.memoCount}</span>
            </Link>
          ))}
        </section>
      );
    })
  );
};
