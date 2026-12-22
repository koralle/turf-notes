import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { EmptyState, LoadMore, buttonClass } from "@turf-notes/ui";
import { NotebookText, Plus, Search, SearchX, X } from "lucide-react";
import { memo, useDeferredValue, useEffect, useState } from "react";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";
import * as v from "valibot";

import { QueryBoundary } from "../../components/query-boundary";
import { ReadError } from "../../components/query-fallbacks";
import { MemoList } from "../../features/memo/memo-row";
import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { memoListQuery } from "../../rpc/queries";

// 検索語は URL が正本。共有・戻る・リロードでも結果が消えない。
// 想定外の形（数値の q 等）は空検索として扱う。
const homeSearchSchema = v.fallback(v.object({ q: v.optional(v.string()) }), {
  q: undefined,
});

export const Route = createFileRoute("/_app/")({
  validateSearch: homeSearchSchema,
  loaderDeps: ({ search }) => ({ q: search.q ?? "" }),
  loader: async ({ context, deps }) =>
    await context.queryClient.infiniteQuery(memoListQuery(deps.q)),
  head: () => ({ meta: [{ title: "メモ · Turf Notes" }] }),
  errorComponent: ReadError,
  component: HomePage,
});

const topbar = css({
  alignItems: "center",
  display: "flex",
  flexWrap: { base: "wrap", md: "nowrap" },
  rowGap: { base: "lg", md: "xl" },
  columnGap: "xl",
  px: "page",
  pt: { base: "xl", md: "2xl" },
});

// 見た目はボタンだが、することは遷移なのでリンク。
const newButtonWrap = css({ display: { base: "none", md: "block" } });

// モバイルはタイトル行の下に全幅で置く（Apple メモ型）。
// デスクトップはタイトルと並べて上限幅に収める（Slack の上部検索型）。
const searchWrap = css({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "10px",
  boxShadow: "0 1px 3px rgb(28 27 23 / 0.05)",
  borderStyle: "solid",
  borderWidth: "1px",
  display: "flex",
  flex: { base: "1 1 100%", md: "0 1 400px" },
  gap: "md",
  h: { base: "44px", md: "auto" },
  marginLeft: { md: "auto" },
  px: "xl",
  py: { base: "0", md: "md" },
  // 入力欄自身は outline を消しているので、リングは器に描く（入力欄は flex:1 で器いっぱいに
  // 広がるため、同じ枠に重ねるほうが素直）。枠色だけの変化は 1.5:1 程度で見えない。
  _focusWithin: {
    borderColor: "accentBorder",
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },
});

const searchIcon = css({
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
});

const searchInput = css({
  bg: "bgSurface",
  border: "none",
  color: "textPrimary",
  flex: 1,
  fontFamily: "inherit",
  fontSize: { base: "1rem", md: "0.8125rem" },
  minWidth: 0,
  // リングは外側の searchWrap が _focusWithin で持つ。
  outline: "none",
  p: 0,
  _placeholder: { color: "textSecondary" },
});

const clearButton = css({
  alignItems: "center",
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
  h: "100%",
  justifyContent: "center",
  w: "44px",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
});

// クリアボタンが出る前に同じ幅を空けておき、入力欄が横にずれないようにする。
const clearSpacer = css({ flexShrink: 0, w: "44px" });

const resultNote = css({
  color: "textTertiary",
  display: { base: "block", md: "none" },
  fontSize: "0.6875rem",
  mb: "lg",
});

const timeline = css({
  flex: 1,
  overflow: "auto",
  // FAB（下76px＋高さ54px）の分を空ける。最終行がFABの下に潜らないように。
  pb: {
    base: "calc(146px + env(safe-area-inset-bottom))",
    md: "4xl",
  },
  px: "page",
  pt: "sm",
});

const fab = css({
  alignItems: "center",
  bg: "accentSolid",
  borderRadius: "16px",
  boxShadow: "0 8px 20px rgb(21 128 61 / 0.32)",
  color: "accentOnSolid",
  display: { base: "flex", md: "none" },
  h: "54px",
  justifyContent: "center",
  position: "fixed",
  right: "calc(var(--spacing-xl) + env(safe-area-inset-right))",
  w: "54px",
  zIndex: 20,
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "textPrimary",
    outlineOffset: "2px",
  },
});

function HomePage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const [query, setQuery] = useState(q ?? "");
  // 1文字ごとに API を叩かないよう、入力が止まってから検索する。
  const search = useDebouncedValue(query).trim();

  // 戻る／進むで URL が変わったら入力欄も合わせる（入力中に確定した検索語では上書きしない）。
  const [prevQ, setPrevQ] = useState(q);

  if (prevQ !== q) {
    setPrevQ(q);

    if ((q ?? "") !== search) {
      setQuery(q ?? "");
    }
  }

  // 確定した検索語を URL へ反映する（履歴は増やさず置き換え）。
  useEffect(() => {
    if (search !== (q ?? "")) {
      void navigate({
        to: "/",
        search: { q: search === "" ? undefined : search },
        replace: true,
      });
    }
  }, [navigate, q, search]);

  return (
    <>
      <div className={topbar}>
        {/* 見出しは読み上げ用にだけ残す（画面上は検索バーがヘッダーになる） */}
        <h1 className={visuallyHidden()}>メモ</h1>
        <div className={searchWrap}>
          <span aria-hidden="true" className={searchIcon}>
            <Search size={17} />
          </span>
          <input
            aria-label="メモを検索"
            autoComplete="off"
            name="q"
            className={searchInput}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder="検索"
            type="search"
            value={query}
          />
          {query === "" ? (
            <span aria-hidden="true" className={clearSpacer} />
          ) : (
            <button
              aria-label="検索をクリア"
              className={clearButton}
              onClick={() => {
                setQuery("");
              }}
              type="button"
            >
              <X aria-hidden="true" size={15} />
            </button>
          )}
        </div>
        <div className={newButtonWrap}>
          <Link className={buttonClass()} to="/memos/new">
            <Plus aria-hidden="true" size={14} />
            新規メモ
          </Link>
        </div>
      </div>

      <div className={timeline}>
        <QueryBoundary>
          <Timeline search={search} />
        </QueryBoundary>
      </div>

      <Link
        aria-label="新規メモ"
        className={fab}
        style={{ bottom: "calc(76px + env(safe-area-inset-bottom))" }}
        to="/memos/new"
      >
        <Plus aria-hidden="true" size={22} />
      </Link>
    </>
  );
}

/**
 * タイムライン本体。確定した検索語の反映は deferred にし、再取得中は前の結果を残す。
 * 表示中の検索語も deferred 側にそろえる（新しい検索語と古い件数が食い違わないように）。
 */
const Timeline = memo(({ search }: { search: string }) => {
  const deferredSearch = useDeferredValue(search);
  const list = useSuspenseInfiniteQuery(memoListQuery(deferredSearch));

  const items = list.data.pages.flatMap((page) => page.items);

  let liveText = "";

  if (deferredSearch !== "" && !list.isFetching) {
    liveText = list.hasNextPage
      ? `「${deferredSearch}」の結果 ${items.length}件以上を表示中`
      : `「${deferredSearch}」の結果 ${items.length}件`;
  }

  const liveRegion = (
    <span aria-live="polite" className={visuallyHidden()}>
      {liveText}
    </span>
  );

  if (items.length === 0) {
    return (
      <>
        {liveRegion}
        <EmptyState
          icon={
            deferredSearch === "" ? (
              <NotebookText size={28} />
            ) : (
              <SearchX size={28} />
            )
          }
        >
          {deferredSearch === ""
            ? "まだメモがありません。新規メモから始めてください。"
            : "見つかりませんでした。"}
        </EmptyState>
      </>
    );
  }

  return (
    <>
      {liveRegion}
      {deferredSearch !== "" && !list.hasNextPage ? (
        <div className={resultNote}>
          「{deferredSearch}」の検索結果 {items.length}件
        </div>
      ) : null}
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
