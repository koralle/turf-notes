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
  // oxlint-disable-next-line panda-web/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  maxW: { base: "45rem", _sidebar: "none" },
  mx: { base: "auto", _sidebar: "0" },
  pb: "4xl",
  pt: { base: "xl", md: "2xl" },
  px: "page",
  w: "full",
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
