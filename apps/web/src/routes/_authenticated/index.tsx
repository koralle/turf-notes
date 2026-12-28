import { createFileRoute } from "@tanstack/react-router";
import { css } from "styled-system/css";

import { QueryBoundary } from "../../components/query-boundary";
import { ReadError } from "../../components/query-fallbacks";
import { memoListQuery } from "../../rpc/queries";
import { Timeline } from "./-components/memo-timeline";

export const Route = createFileRoute("/_authenticated/")({
  loader: async ({ context }) =>
    await context.queryClient.infiniteQuery(memoListQuery()),
  head: () => ({ meta: [{ title: "メモ · Turf Notes" }] }),
  staticData: { topBar: true },
  errorComponent: ReadError,
  component: HomePage,
});

const pageTitle = css({
  fontSize: "display",
  m: 0,
  mb: "sm",
  textStyle: "heading",
});

const timeline = css({
  maxW: { base: "5xl", _sidebar: "none" },
  mx: { base: "auto", _sidebar: "0" },
  pb: { base: "2xl", md: "4xl" },
  px: "page",
  pt: "xl",
  w: "100%",
  _sidebar: { pt: "2xl" },
});

function HomePage() {
  return (
    <div className={timeline}>
      <h1 className={pageTitle}>メモ</h1>
      <QueryBoundary>
        <Timeline />
      </QueryBoundary>
    </div>
  );
}
