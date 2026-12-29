import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { EmptyState, LoadMore, buttonClass } from "@turf-notes/ui";
import { NotebookText, Plus } from "lucide-react";
import { memo } from "react";

import { useMemoPathOriginState } from "../../../../features/memo/memo-back";
import { MemoList } from "../../../../features/memo/memo-row";
import { memoListQuery } from "../../../../rpc/queries";

/** タイムライン本体。 */
export const Timeline = memo(() => {
  const list = useSuspenseInfiniteQuery(memoListQuery());
  const items = list.data.pages.flatMap((page) => page.items);
  const newMemoState = useMemoPathOriginState();

  if (items.length === 0) {
    return (
      <EmptyState
        action={
          <Link className={buttonClass()} state={newMemoState} to="/memos/new">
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
