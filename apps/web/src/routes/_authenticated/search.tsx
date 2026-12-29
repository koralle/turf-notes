import {
  createFileRoute,
  Link,
  redirect,
  useCanGoBack,
  useNavigate,
} from "@tanstack/react-router";
import { MobileHeader, buttonClass } from "@turf-notes/ui";
import { ArrowLeft } from "lucide-react";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { ReadError } from "../../components/query-fallbacks";
import {
  MobileBackButton,
  useGoBackOr,
} from "../../features/mobile-nav/back-button";
import { MobileSearchButton } from "../../features/search";
import {
  searchStatusText,
  useSearchState,
} from "../../features/search/use-search-state";
import { memoSearchListQuery } from "../../rpc/queries";
import { SearchQueryForm } from "./-components/search-query-form";
import { SearchResults } from "./-components/search-results";
import { searchSchema } from "./-lib/search-schema";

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

const backWrap = css({
  display: "none",
  _sidebar: { display: "block" },
});

const frame = css({
  maxW: "5xl",
  mx: { base: "auto", _sidebar: "0" },
  w: "100%",
});

const heading = css({
  fontSize: "subhead",
  fontWeight: "bold",
  letterSpacing: "0.02em",
  m: 0,
  textStyle: "heading",
});

function SearchPage() {
  const { q } = Route.useLoaderData();
  const navigate = useNavigate();
  const canGoBack = useCanGoBack();
  const goBack = useGoBackOr("/");
  const backLabel = canGoBack ? "前の画面に戻る" : "メモ一覧に戻る";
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
        leading={<MobileBackButton onBack={goBack} />}
        trailing={<MobileSearchButton />}
      />
      <div className={frame}>
        <div className={header}>
          <div className={backWrap}>
            <Link
              className={buttonClass({ size: "md", variant: "outline" })}
              onClick={(event) => {
                if (
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                ) {
                  return;
                }

                event.preventDefault();
                goBack();
              }}
              title={backLabel}
              to="/"
            >
              <ArrowLeft aria-hidden="true" size={14} />
              {backLabel}
            </Link>
          </div>
          <h1 className={heading}>「{q}」の検索結果</h1>
        </div>
        <SearchQueryForm key={q} onSearch={search} q={q} />
        <SearchResults q={q} />
      </div>
      <output aria-atomic="true" className={visuallyHidden()}>
        {searchStatusText(searchState, q)}
      </output>
    </>
  );
}
