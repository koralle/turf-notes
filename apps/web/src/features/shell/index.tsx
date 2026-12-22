import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { TagKindIcon } from "@turf-notes/ui";
import { Home, SlidersHorizontal, Tag } from "lucide-react";
import { ViewTransition, useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { selectSidebarTags } from "../../lib/sidebar-tags";
import { tagsQuery } from "../../rpc/queries";

/** 読み上げにだけ渡す件数ラベル用。毎レンダー呼ばずに1つ作る。 */
const srOnly = visuallyHidden();

const shell = css({
  display: "flex",
  flexDirection: { base: "column", md: "row" },
  // 横向きスマホではサイドバーをやめるので、タブバーが下に来るよう縦積みに戻す。
  _shortTouch: { "&&": { flexDirection: "column" } },
  // レイアウト高は svh（ツールバー表示時の安定値）。dvh はツールバーの開閉で伸縮する。
  height: "100svh",
  overflow: "hidden",
});

const sidebar = css({
  bg: "bgSurface",
  borderRightColor: "borderSubtle",
  borderRightStyle: "solid",
  borderRightWidth: "1px",
  display: { base: "none", md: "flex" },
  // 横向きスマホ（高さが足りないタッチ端末）はタブバー側に切り替える。
  // `&&` は md の display に勝つため（同じ詳細度だと条件の並び順で負ける）。
  _shortTouch: { "&&": { display: "none" } },
  flex: "0 0 244px",
  flexDirection: "column",
  gap: "2px",
  overflow: "auto",
  py: "3xl",
  px: "xl",
  width: "244px",
  _pointerCoarse: { py: "xl" },
});

// 既定は読み上げ用にだけ残し（visuallyHidden と同じ）、フォーカスで初めて見える。
// 隠れている間の position / clip / 幅 / 高さ / 余白 は srOnly が持っている。
// _focusVisible は疑似クラス分だけ詳細度が高いので、ここで打ち消せば
// スタイルシートの並び順に依らずに見える状態になる。
const skipLink = css(visuallyHidden.raw(), {
  left: "lg",
  top: "lg",
  zIndex: 50,
  _focusVisible: {
    alignItems: "center",
    bg: "bgSurface",
    borderColor: "accentBorder",
    borderRadius: "8px",
    borderStyle: "solid",
    borderWidth: "2px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
    clip: "auto",
    color: "textPrimary",
    display: "inline-flex",
    fontSize: "0.8125rem",
    fontWeight: 600,
    h: "auto",
    m: 0,
    overflow: "visible",
    position: "fixed",
    px: "xl",
    py: "md",
    textDecoration: "none",
    w: "auto",
  },
});

const brand = css({
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  gap: "md",
  pb: "xl",
  px: "md",
  _pointerCoarse: { pb: "lg" },
});

const mark = css({
  alignItems: "center",
  bg: "accentSolid",
  borderRadius: "8px",
  boxShadow: "0 1px 3px rgb(28 27 23 / 0.18)",
  color: "accentOnSolid",
  display: "flex",
  fontSize: "0.75rem",
  fontWeight: 700,
  h: "26px",
  justifyContent: "center",
  w: "26px",
});

const navList = css({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
});

const navItem = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textSecondary",
  display: "flex",
  fontSize: "0.84375rem",
  gap: "md",
  minH: "36px",
  position: "relative",
  px: "md",
  py: "md",
  textDecoration: "none",
  _hover: { bg: "bgPage", color: "textPrimary" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _currentPage: { bg: "accentSubtle", color: "accentText", fontWeight: 600 },
  _pointerCoarse: { minH: "44px" },
});

const sideLabel = css({
  color: "textTertiary",
  fontSize: "0.71875rem",
  fontWeight: 600,
  letterSpacing: "0.03em",
  mt: "xl",
  mb: "sm",
  px: "md",
  _pointerCoarse: { mb: "xs", mt: "lg" },
});

const tagRow = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textPrimary",
  display: "flex",
  fontSize: "0.78125rem",
  gap: "md",
  minH: "28px",
  position: "relative",
  px: "md",
  py: "xs",
  textDecoration: "none",
  _hover: { bg: "bgPage" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _currentPage: { bg: "accentSubtle", color: "accentText", fontWeight: 600 },
  _pointerCoarse: { minH: "44px" },
});

const tagName = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const countStyle = css({
  color: "textTertiary",
  flexShrink: 0,
  fontSize: "0.6875rem",
  fontVariantNumeric: "tabular-nums",
  ml: "auto",
  "a[aria-current=page] &": { color: "textSecondary" },
});

const mainCol = css({
  bg: "bgPage",
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  minWidth: 0,
  overflow: "auto",
});

const Sidebar = () => {
  // `/_app` の loader が温めている。ここは読むだけ。
  const tags = useQuery(tagsQuery);
  const recentTagsId = useId();

  const allTags = tags.data ?? [];
  const recentTags = selectSidebarTags(allTags);

  return (
    <div className={sidebar}>
      <div className={brand}>
        <span aria-hidden="true" className={mark}>
          T
        </span>
        <span className={css({ fontSize: "0.84375rem", fontWeight: 600 })}>
          Turf Notes
        </span>
      </div>
      <nav aria-label="メイン">
        <ul className={navList}>
          <li>
            <Link activeOptions={{ exact: true }} className={navItem} to="/">
              <Home aria-hidden="true" size={15} />
              ホーム
            </Link>
          </li>
          <li>
            <Link
              activeOptions={{ exact: true }}
              className={navItem}
              to="/tags"
            >
              <Tag aria-hidden="true" size={15} />
              タグ
              {allTags.length > 0 ? (
                <span className={countStyle}>
                  <span aria-hidden="true">{allTags.length}</span>
                  <span className={srOnly}>{`${allTags.length}件`}</span>
                </span>
              ) : null}
            </Link>
          </li>
          <li>
            <Link className={navItem} to="/settings">
              <SlidersHorizontal aria-hidden="true" size={15} />
              設定
            </Link>
          </li>
        </ul>
      </nav>
      {recentTags.length === 0 ? null : (
        <nav aria-labelledby={recentTagsId}>
          <div className={sideLabel} id={recentTagsId}>
            最近のタグ
          </div>
          <ol className={navList}>
            {recentTags.map((tag) => (
              <li key={tag.id}>
                <Link
                  className={tagRow}
                  params={{ tagId: String(tag.id) }}
                  to="/tags/$tagId"
                >
                  <TagKindIcon kind={tag.kind} />
                  <span className={tagName}>{tag.name}</span>
                  <span className={countStyle}>
                    <span aria-hidden="true">{tag.memoCount}</span>
                    <span className={srOnly}>{`${tag.memoCount}件`}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
};

const tabBar = css({
  alignItems: "stretch",
  bg: "bgSurface",
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: { base: "flex", md: "none" },
  _shortTouch: { "&&": { display: "flex" } },
  flex: "0 0 auto",
  minH: "60px",
});

const tabList = css({
  alignItems: "stretch",
  display: "flex",
  flex: 1,
});

const tabListItem = css({
  display: "flex",
  flex: 1,
});

const tabIcon = css({
  alignItems: "center",
  borderRadius: "999px",
  display: "flex",
  justifyContent: "center",
  px: "xl",
  py: "xs",
  "a[aria-current=page] &": { bg: "accentSubtle" },
});

const tab = css({
  alignItems: "center",
  color: "textSecondary",
  display: "flex",
  flex: 1,
  flexDirection: "column",
  fontSize: "0.625rem",
  gap: "xs",
  justifyContent: "center",
  letterSpacing: "0.02em",
  textDecoration: "none",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _currentPage: { color: "accentText", fontWeight: 600 },
});

const MobileTabs = () => (
  <nav
    aria-label="メイン"
    className={tabBar}
    style={{
      height: "calc(60px + env(safe-area-inset-bottom))",
      paddingBottom: "env(safe-area-inset-bottom)",
    }}
  >
    <ul className={tabList}>
      <li className={tabListItem}>
        <Link activeOptions={{ exact: true }} className={tab} to="/">
          <span className={tabIcon}>
            <Home aria-hidden="true" size={20} />
          </span>
          ホーム
        </Link>
      </li>
      <li className={tabListItem}>
        <Link activeOptions={{ exact: true }} className={tab} to="/tags">
          <span className={tabIcon}>
            <Tag aria-hidden="true" size={20} />
          </span>
          タグ
        </Link>
      </li>
      <li className={tabListItem}>
        <Link className={tab} to="/settings">
          <span className={tabIcon}>
            <SlidersHorizontal aria-hidden="true" size={20} />
          </span>
          設定
        </Link>
      </li>
    </ul>
  </nav>
);

export const AppShell = ({ children }: { children: ReactNode }) => {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const mainRef = useRef<HTMLElement>(null);

  // クライアント遷移ではフォーカスも画面の読み上げも起きないので、新しい画面の
  // 本文へ移す（読み上げはそこで始まる）。初回描画では奪わない。
  const lastPathname = useRef(pathname);

  useEffect(() => {
    if (lastPathname.current === pathname) {
      return;
    }

    lastPathname.current = pathname;
    mainRef.current?.focus();
  }, [pathname]);

  const isTopLevel =
    pathname === "/" || pathname === "/tags" || pathname === "/settings";

  return (
    <div
      className={shell}
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      <a
        className={skipLink}
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
      >
        メインコンテンツへスキップ
      </a>
      <Sidebar />
      <main className={mainCol} id="main-content" ref={mainRef} tabIndex={-1}>
        <ViewTransition default="none" enter="auto" exit="auto">
          {children}
        </ViewTransition>
      </main>
      {isTopLevel ? <MobileTabs /> : null}
    </div>
  );
};
