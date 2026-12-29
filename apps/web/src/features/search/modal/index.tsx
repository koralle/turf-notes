/* oxlint-disable jsx-a11y/prefer-tag-over-role -- 検索状態の文言を安定した role=status/alert の告知領域として出す */
import {
  ErrorBoundary,
  Suspense,
  useErrorBoundaryFallbackProps,
} from "@suspensive/react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import type { ReactNode, TransitionFunction } from "react";
import { useDeferredValue, useId, useRef, useState } from "react";
import { Autocomplete } from "react-aria-components";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { useDebouncedValue } from "../../../hooks/use-debounced-value";
import { memoOriginState } from "../../memo/memo-back";
import { searchStatusText, useSearchState } from "../use-search-state";
import { SearchFooter } from "./footer";
import {
  SearchFailed,
  SearchIdle,
  SearchLoading,
  SearchResults,
} from "./search-results";
import { SearchRow } from "./search-row";

const body = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  outline: "none",
});

const SearchErrorFallback = ({ onRetry }: { onRetry: () => void }) => {
  const { reset } = useErrorBoundaryFallbackProps();

  return (
    <SearchFailed
      onRetry={() => {
        onRetry();
        reset();
      }}
    />
  );
};

/** 候補の取得の待ちと失敗を受ける境界。再試行は失敗した取得を未取得に戻す。 */
const SearchQueryBoundary = ({
  children,
  onClear,
  onRetry,
  resetKey,
}: {
  children: ReactNode;
  onClear: () => void;
  onRetry: () => void;
  resetKey: string;
}) => {
  const queryClient = useQueryClient();

  return (
    <ErrorBoundary
      fallback={<SearchErrorFallback onRetry={onRetry} />}
      onReset={() => {
        void queryClient.resetQueries({
          predicate: (query) => query.state.status === "error",
        });
      }}
      resetKeys={[resetKey]}
    >
      <Suspense fallback={<SearchLoading onClear={onClear} />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
};

const SearchBody = ({
  deferredSearch,
  hintId,
  isIdle,
  isPending,
  listboxId,
  onClear,
  onClose,
  onRetry,
  onSelect,
  search,
}: {
  deferredSearch: string;
  hintId: string;
  isIdle: boolean;
  isPending: boolean;
  listboxId: string;
  onClear: () => void;
  onClose: TransitionFunction;
  onRetry: () => void;
  onSelect: (id: MemoSummary["id"]) => ReturnType<TransitionFunction>;
  search: string;
}) => {
  if (isIdle) {
    return <SearchIdle hintId={hintId} onClose={onClose} />;
  }

  if (search === "" || deferredSearch === "") {
    return <SearchLoading onClear={onClear} />;
  }

  return (
    <SearchQueryBoundary onClear={onClear} onRetry={onRetry} resetKey={search}>
      <SearchResults
        isPending={isPending}
        listboxId={listboxId}
        onClose={onClose}
        onSelect={onSelect}
        search={deferredSearch}
      />
    </SearchQueryBoundary>
  );
};

/** 検索モーダルの中身。開いている間だけマウントされ、閉じると入力値は消える。 */
export const SearchModalContent = ({
  onClose,
}: {
  onClose: TransitionFunction;
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const location = useRouterState({
    select: (routerState) => routerState.location,
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const listboxId = useId();
  // 1文字ごとに API を叩かないよう、入力が止まってから検索する。
  const search = useDebouncedValue(query).trim();
  const deferredSearch = useDeferredValue(search);
  const trimmedQuery = query.trim();
  const isIdle = trimmedQuery === "";
  const targetState = useSearchState(search);
  const shownState = useSearchState(deferredSearch);

  const isShowingResults =
    deferredSearch !== "" &&
    (shownState.status === "ready" || shownState.status === "more");

  const isPending =
    !isIdle &&
    targetState.status !== "error" &&
    (trimmedQuery !== search ||
      deferredSearch !== search ||
      targetState.status === "pending");

  const liveStatus =
    !isIdle && !isPending && deferredSearch !== ""
      ? searchStatusText(shownState, deferredSearch)
      : "";

  const liveAlert =
    targetState.status === "error"
      ? "検索を完了できませんでした。通信状況を確認して再試行してください。"
      : "";

  const select = async (id: MemoSummary["id"]) => {
    const { href } = location;

    await onClose();
    await navigate({
      params: { memoId: id },
      state: memoOriginState({ href, kind: "path" }),
      to: "/memos/$memoId",
    });
  };

  const clear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <Autocomplete inputValue={query} onInputChange={setQuery}>
      <div className={body}>
        <SearchRow
          describedBy={isIdle ? hintId : undefined}
          inputRef={inputRef}
          isPending={isPending}
          isReady={isShowingResults}
          listboxId={listboxId}
          onClose={onClose}
          query={query}
        />
        <SearchBody
          deferredSearch={deferredSearch}
          hintId={hintId}
          isIdle={isIdle}
          isPending={isPending}
          listboxId={listboxId}
          onClear={clear}
          onClose={onClose}
          onRetry={() => {
            inputRef.current?.focus();
          }}
          onSelect={select}
          search={search}
        />
        <SearchFooter
          onClose={onClose}
          ready={isShowingResults && !isPending}
          searchQuery={deferredSearch}
        />
        <div aria-atomic="true" className={visuallyHidden()} role="status">
          {liveStatus}
        </div>
        <div aria-atomic="true" className={visuallyHidden()} role="alert">
          {liveAlert}
        </div>
      </div>
    </Autocomplete>
  );
};
