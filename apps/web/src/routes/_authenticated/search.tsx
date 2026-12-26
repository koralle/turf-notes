import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  Link,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
import {
  EmptyState,
  LoadMore,
  MobileHeader,
  buttonClass,
} from "@turf-notes/ui";
import { ArrowLeft, SearchX } from "lucide-react";
import { memo } from "react";
import { css } from "styled-system/css";
import * as v from "valibot";

import { QueryBoundary } from "../../components/query-boundary";
import { ReadError } from "../../components/query-fallbacks";
import { MemoList } from "../../features/memo/memo-row";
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

const results = css({
  flex: 1,
  overflow: "auto",
  pb: { base: "2xl", md: "4xl" },
  px: "page",
  pt: "lg",
});

function SearchPage() {
  const { q } = Route.useLoaderData();
  const navigate = useNavigate();

  return (
    <>
      <MobileHeader
        onBack={() => {
          void navigate({ to: "/" });
        }}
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
      <div className={results}>
        <QueryBoundary>
          <SearchResults q={q} />
        </QueryBoundary>
      </div>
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
