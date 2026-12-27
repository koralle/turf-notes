import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  Link,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
import {
  Button,
  EmptyState,
  LoadMore,
  MobileHeader,
  buttonClass,
} from "@turf-notes/ui";
import { ArrowLeft, SearchX } from "lucide-react";
import type { SyntheticEvent } from "react";
import { memo, useState } from "react";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";
import * as v from "valibot";

import { QueryBoundary } from "../../components/query-boundary";
import { ReadError } from "../../components/query-fallbacks";
import { MemoList } from "../../features/memo/memo-row";
import { MobileSearchButton } from "../../features/search";
import { SearchInput } from "../../features/search/search-input";
import {
  searchStatusText,
  useSearchState,
} from "../../features/search/use-search-state";
import { memoSearchListQuery } from "../../rpc/queries";

const searchSchema = v.fallback(v.object({ q: v.optional(v.string()) }), {
  q: undefined,
});

export const Route = createFileRoute("/_authenticated/search")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ q: (search.q ?? "").trim() }),
  loader: async ({ context, deps }) => {
    if (deps.q === "") {
      throw redirect({ to: "/" });
    }

    await context.queryClient.infiniteQuery(memoSearchListQuery(deps.q));

    return { q: deps.q };
  },
  head: () => ({ meta: [{ title: "検索結果 · Turf Notes" }] }),
  errorComponent: ReadError,
  component: SearchPage,
});

const header = css({
  alignItems: "baseline",
  display: "flex",
  flexWrap: "wrap",
  gap: "lg",
  px: "page",
  pt: { base: "xl", md: "2xl" },
});

const backWrap = css({ display: { base: "none", md: "block" } });

const heading = css({
  fontSize: "subhead",
  fontWeight: "bold",
  letterSpacing: "0.02em",
  m: 0,
  textStyle: "heading",
});

const searchBar = css({
  px: "page",
  pt: "lg",
});

const searchForm = css({
  alignItems: "center",
  display: "flex",
  gap: "md",
});

const submitButton = css({
  flexShrink: 0,
  h: "44px",
  px: "lg",
});

const results = css({
  flex: 1,
  overflow: "auto",
  pb: { base: "2xl", md: "4xl" },
  px: "page",
  pt: "lg",
});

const SearchQueryForm = ({
  onSearch,
  q,
}: {
  onSearch: (q: string) => void;
  q: string;
}) => {
  const [value, setValue] = useState<string>(() => q);

  const submit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value);
  };

  return (
    <form className={searchForm} onSubmit={submit}>
      <SearchInput onValueChange={setValue} query={value} variant="page" />
      <Button
        aria-label="検索を実行"
        className={submitButton}
        size="md"
        type="submit"
        variant="primary"
      >
        検索
      </Button>
    </form>
  );
};

function SearchPage() {
  const { q } = Route.useLoaderData();
  const navigate = useNavigate();
  const searchState = useSearchState(q);

  const search = (next: string) => {
    const trimmed = next.trim();

    if (trimmed === "") {
      void navigate({ to: "/" });

      return;
    }

    if (trimmed === q) {
      return;
    }

    void navigate({ to: "/search", search: { q: trimmed } });
  };

  return (
    <>
      <MobileHeader
        onBack={() => {
          void navigate({ to: "/" });
        }}
        search={<MobileSearchButton />}
        title="検索結果"
      />
      <div className={header}>
        <div className={backWrap}>
          <Link
            className={buttonClass({ size: "sm", variant: "outline" })}
            to="/"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            メモ一覧に戻る
          </Link>
        </div>
        <h1 className={heading}>「{q}」の検索結果</h1>
      </div>
      <div className={searchBar}>
        <SearchQueryForm key={q} onSearch={search} q={q} />
      </div>
      <div className={results}>
        <QueryBoundary>
          <SearchResults q={q} />
        </QueryBoundary>
      </div>
      <output aria-atomic="true" className={visuallyHidden()}>
        {searchStatusText(searchState, q)}
      </output>
    </>
  );
}

/** 検索結果本体。「すべての結果を見る」から来るページ。 */
const SearchResults = memo(({ q }: { q: string }) => {
  const list = useSuspenseInfiniteQuery(memoSearchListQuery(q));
  const items = list.data.pages.flatMap((page) => page.items);

  if (items.length === 0) {
    return (
      <EmptyState icon={<SearchX size={28} />}>
        「{q}」に一致するメモはありませんでした。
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

SearchResults.displayName = "SearchResults";
