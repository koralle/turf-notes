import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EmptyState, LoadMore, buttonClass } from "@turf-notes/ui";
import { NotebookText, Plus } from "lucide-react";
import { memo } from "react";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { QueryBoundary } from "../../components/query-boundary";
import { ReadError } from "../../components/query-fallbacks";
import { MemoList } from "../../features/memo/memo-row";
import { memoListQuery } from "../../rpc/queries";

export const Route = createFileRoute("/_authenticated/")({
  loader: async ({ context }) =>
    await context.queryClient.infiniteQuery(memoListQuery()),
  head: () => ({ meta: [{ title: "メモ · Turf Notes" }] }),
  errorComponent: ReadError,
  component: HomePage,
});

// 読み上げにだけ渡す文字列用。
const srOnly = visuallyHidden();

const timeline = css({
  flex: 1,
  overflow: "auto",
  pb: { base: "2xl", md: "4xl" },
  px: "page",
  pt: "xl",
  _sidebar: { pt: "2xl" },
});

function HomePage() {
  return (
    <>
      <h1 className={srOnly}>メモ</h1>
      <div className={timeline}>
        <QueryBoundary>
          <Timeline />
        </QueryBoundary>
      </div>
    </>
  );
}

/** タイムライン本体。 */
const Timeline = memo(() => {
  const list = useSuspenseInfiniteQuery(memoListQuery());
  const items = list.data.pages.flatMap((page) => page.items);

  if (items.length === 0) {
    return (
      <EmptyState
        action={
          <Link className={buttonClass()} to="/memos/new">
            <Plus aria-hidden="true" size={14} />
            新規メモ
          </Link>
        }
        icon={<NotebookText size={28} />}
      >
        まだメモがありません。
      </EmptyState>
    );
  }

  return (
    <>
      <MemoList memos={items} />
      {list.hasNextPage ? (
        <LoadMore
          action={async () => {
            await list.fetchNextPage();
          }}
        />
      ) : null}
    </>
  );
});

Timeline.displayName = "Timeline";
