import { createFileRoute } from "@tanstack/react-router";
import { css } from "styled-system/css";

import { QueryBoundary } from "../../../components/query-boundary";
import { TagGroups } from "./-components/tag-groups";

export const Route = createFileRoute("/_authenticated/tags/")({
  component: TagsPage,
  head: () => ({ meta: [{ title: "タグ · Turf Notes" }] }),
  staticData: { topBar: true },
});

const wrap = css({
  maxW: { base: "45rem", _sidebar: "none" },
  mx: { base: "auto", _sidebar: "0" },
  pb: "4xl",
  pt: { base: "xl", md: "2xl" },
  px: "page",
  w: "100%",
});

const title = css({
  fontSize: "display",
  m: 0,
  textStyle: "heading",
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
