import { notifyManager, useQueryClient } from "@tanstack/react-query";
import type { InfiniteData } from "@tanstack/react-query";
import type { MemoListOutput } from "@turf-notes/api-contract/schemas";
import { useCallback, useMemo, useSyncExternalStore } from "react";

import { memoSearchListQuery } from "../../rpc/queries";

/** 検索語に対応する候補の状態。入力欄と候補の境界の外から見るために使う。 */
interface SearchState {
  count: number;
  hasMore: boolean;
  status: "idle" | "pending" | "error" | "empty" | "ready" | "more";
}

export const searchStatusText = (
  state: SearchState,
  search: string
): string => {
  if (state.status === "empty") {
    return `「${search}」の検索結果は0件です。`;
  }

  if (state.status === "ready" || state.status === "more") {
    const suffix = state.status === "more" ? "以上" : "";

    return `「${search}」の検索結果は${state.count}件${suffix}です。`;
  }

  return "";
};

const parseSnapshot = (snapshot: string): SearchState => {
  if (
    snapshot === "idle" ||
    snapshot === "pending" ||
    snapshot === "error" ||
    snapshot === "empty"
  ) {
    return { count: 0, hasMore: false, status: snapshot };
  }

  const [kind, rawCount] = snapshot.split(":");
  const hasMore = kind === "more";

  return {
    count: Number(rawCount),
    hasMore,
    status: hasMore ? "more" : "ready",
  };
};

export const useSearchState = (search: string): SearchState => {
  const queryClient = useQueryClient();

  const subscribe = useCallback(
    (onChange: () => void) =>
      queryClient.getQueryCache().subscribe((event) => {
        // 読むのは query の状態だけ。observer の出入りと、状態が変わった後の
        // 取得完了では通知しない（消えた query は pending に戻るので拾う）。
        if (event.type !== "updated" && event.type !== "removed") {
          return;
        }

        // 取得の開始・完了は描画中にも起きるので、通知を次のタスクへ逃がす。
        notifyManager.schedule(onChange);
      }),
    [queryClient]
  );

  const getSnapshot = useCallback((): string => {
    if (search === "") {
      return "idle";
    }

    const state = queryClient.getQueryState<InfiniteData<MemoListOutput>>(
      memoSearchListQuery(search).queryKey
    );

    if (state === undefined) {
      return "pending";
    }

    if (state.status === "error") {
      return "error";
    }

    if (state.status !== "success") {
      return "pending";
    }

    const { data } = state;

    /* v8 ignore next -- @preserve status が success なら data は必ずある（型を満たすためだけの分岐） */
    if (data === undefined) {
      return "pending";
    }

    const { pages } = data;
    const last = pages.at(-1);
    const count = pages.reduce((sum, page) => sum + page.items.length, 0);

    if (last === undefined || count === 0) {
      return "empty";
    }

    return last.nextCursor === null ? `ready:${count}` : `more:${count}`;
  }, [queryClient, search]);

  const snapshot = useSyncExternalStore(subscribe, getSnapshot);

  return useMemo(() => parseSnapshot(snapshot), [snapshot]);
};
