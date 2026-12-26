import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import type { SearchPaletteStatus } from "@turf-notes/ui";
import { startTransition, useState } from "react";

import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { memoSearchQuery } from "../../rpc/queries";

/**
 * 検索モーダルの入力・debounce・取得・遷移をまとめる。
 * 見た目と状態ごとの文言は `SearchPaletteCore` が持つ。
 */
export const useSearchPalette = ({
  onOpenChange,
}: {
  onOpenChange: (isOpen: boolean) => void;
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const trimmedQuery = query.trim();
  // 1文字ごとに API を叩かないよう、入力が止まってから検索する。
  const search = useDebouncedValue(query).trim();
  const pending = trimmedQuery !== search;
  const found = useQuery(memoSearchQuery(search));
  const items = found.data?.items ?? [];

  let status: SearchPaletteStatus = "ready";

  if (trimmedQuery === "") {
    status = "idle";
  } else if (pending) {
    status = "loading";
  } else if (found.isError) {
    status = "error";
  } else if (found.isFetching || found.isPlaceholderData || !found.data) {
    status = "loading";
  } else if (items.length === 0) {
    status = "empty";
  }

  // 閉じるときに検索語を捨て、次に開いたときは空から始める。
  const handleOpenChange = (open: boolean) => {
    startTransition(() => {
      setQuery("");
      onOpenChange(open);
    });
  };

  const handleRetry = async () => {
    await found.refetch();
  };

  const handleSelect = (id: MemoSummary["id"]) => {
    startTransition(async () => {
      handleOpenChange(false);
      await navigate({ params: { memoId: id }, to: "/memos/$memoId" });
    });
  };

  return {
    handleOpenChange,
    handleRetry,
    handleSelect,
    items,
    query,
    setQuery,
    status,
    trimmedQuery,
  };
};
