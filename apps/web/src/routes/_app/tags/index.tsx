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
  color: "fgMuted",
  fontSize: "12.5px",
  fontWeight: 600,
  mb: "8px",
  pl: "2px",
});

const groupCard = css({
  bg: "surface",
  borderColor: "border",
  borderRadius: "14px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 1px 3px rgb(28 27 23 / 0.05)",
  overflow: "hidden",
});

const row = css({
  alignItems: "center",
  borderBottomColor: "border",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  color: "fg",
  display: "flex",
  fontSize: "14.5px",
  gap: "9px",
  minH: "50px",
  px: "16px",
  textDecoration: "none",
  _hover: { bg: "canvas" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "accent",
    outlineOffset: "-2px",
  },
  "&:last-child": { borderBottomWidth: "0" },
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
  bg: "surfaceSubtle",
  borderRadius: "999px",
  color: "fgMuted",
  fontSize: "12px",
  fontVariantNumeric: "tabular-nums",
  fontWeight: 600,
  px: "8px",
  py: "2px",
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
          <div className={groupCard}>
            {groupTags.map((tag) => (
              <Link
                className={row}
                key={tag.id}
                params={{ tagId: String(tag.id) }}
                to="/tags/$tagId"
              >
                <span className={`${dot} ${tagDotOf[kind]}`} />
                <span className={name}>{tag.name}</span>
                <span className={count}>
                  <span aria-hidden="true">{tag.memoCount}</span>
                  <span className="visually-hidden">{`${tag.memoCount}件`}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      );
    })
  );
};
