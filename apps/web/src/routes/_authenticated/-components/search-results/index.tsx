import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { EmptyState, LoadMore } from "@turf-notes/ui";
import { SearchX } from "lucide-react";
import { memo, useMemo } from "react";
import { css } from "styled-system/css";

import { QueryBoundary } from "../../../../components/query-boundary";
import { MemoList } from "../../../../features/memo/memo-row";
import { memoSearchListQuery } from "../../../../rpc/queries";

const results = css({
  pb: { base: "2xl", md: "4xl" },
  px: "page",
  pt: "lg",
});

/** 検索結果本体。「すべての結果を見る」から来るページ。 */
const SearchResultsList = memo(({ q }: { q: string }) => {
  const list = useSuspenseInfiniteQuery(memoSearchListQuery(q));
  const items = list.data.pages.flatMap((page) => page.items);
  const origin = useMemo(() => ({ kind: "search" as const, q }), [q]);

  if (items.length === 0) {
    return (
      <EmptyState icon={<SearchX size={28} />}>
        「{q}」に一致するメモはありませんでした。
      </EmptyState>
    );
  }

  return (
    <>
      <MemoList memos={items} origin={origin} />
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

SearchResultsList.displayName = "SearchResultsList";

export const SearchResults = ({ q }: { q: string }) => (
  <div className={results}>
    <QueryBoundary>
      <SearchResultsList q={q} />
    </QueryBoundary>
  </div>
);
