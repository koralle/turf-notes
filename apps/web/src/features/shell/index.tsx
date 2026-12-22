import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { TagKindIcon } from "@turf-notes/ui";
import { Home, SlidersHorizontal, Tag } from "lucide-react";
import { ViewTransition, useId, useRef } from "react";
import type { ReactNode } from "react";
import { css } from "styled-system/css";

import { selectSidebarTags } from "../../lib/sidebar-tags";
import { tagsQuery } from "../../rpc/queries";

const shell = css({
  display: "flex",
  flexDirection: { base: "column", md: "row" },
  // 横向きスマホではサイドバーをやめるので、タブバーが下に来るよう縦積みに戻す。
  _shortTouch: { "&&": { flexDirection: "column" } },
  // アプリの骨格は dvh。ツールバーが隠れれば伸び、Android のキーボードで
  // レイアウトが縮めば（interactive-widget=resizes-content）下のバーも一緒に上がる。
  height: "100dvh",
  overflow: "hidden",
});

const sidebar = css({
  bg: "surface",
  borderRightColor: "border",
  borderRightStyle: "solid",
  borderRightWidth: "1px",
  display: { base: "none", md: "flex" },
  // 横向きスマホ（高さが足りないタッチ端末）はタブバー側に切り替える。
  // `&&` は md の display に勝つため（同じ詳細度だと条件の並び順で負ける）。
  _shortTouch: { "&&": { display: "none" } },
  flex: "0 0 15.25rem",
  flexDirection: "column",
  gap: "2px",
  overflow: "auto",
  py: "3xl",
  px: "xl",
  width: "15.25rem",
  _pointerCoarse: { py: "xl" },
});

const skipLink = css({
  alignItems: "center",
  bg: "surface",
  borderColor: "accent",
  borderRadius: "8px",
  borderStyle: "solid",
  borderWidth: "2px",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
  color: "fg",
  display: "inline-flex",
  fontSize: "0.8125rem",
  fontWeight: 600,
  left: "calc(var(--spacing-lg) + env(safe-area-inset-left))",
  position: "fixed",
  px: "xl",
  py: "md",
  textDecoration: "none",
  top: "calc(var(--spacing-lg) + env(safe-area-inset-top))",
  zIndex: 50,
});

const brand = css({
  alignItems: "center",
  color: "fg",
  display: "flex",
  gap: "md",
  pb: "xl",
  px: "md",
  _pointerCoarse: { pb: "lg" },
});

const mark = css({
  alignItems: "center",
  bg: "accent",
  borderRadius: "8px",
  boxShadow: "0 1px 3px rgb(28 27 23 / 0.18)",
  color: "#fff",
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
  color: "fgMuted",
  display: "flex",
  fontSize: "0.84375rem",
  gap: "md",
  minH: "36px",
  position: "relative",
  px: "md",
  py: "md",
  textDecoration: "none",
  _hover: { bg: "canvas", color: "fg" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "accent",
    outlineOffset: "-2px",
  },
  _currentPage: { bg: "accentSubtle", color: "accent", fontWeight: 600 },
  _pointerCoarse: { minH: "44px" },
});

const sideLabel = css({
  color: "fgFaint",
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
  color: "fg",
  display: "flex",
  fontSize: "0.78125rem",
  gap: "md",
  minH: "28px",
  position: "relative",
  px: "md",
  py: "xs",
  textDecoration: "none",
  _hover: { bg: "canvas" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "accent",
    outlineOffset: "-2px",
  },
  _currentPage: { bg: "accentSubtle", color: "accent", fontWeight: 600 },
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
  color: "fgFaint",
  flexShrink: 0,
  fontSize: "0.6875rem",
  fontVariantNumeric: "tabular-nums",
  ml: "auto",
  "a[aria-current=page] &": { color: "fgMuted" },
});

const mainCol = css({
  bg: "canvas",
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
                  <span className="visually-hidden">{`${allTags.length}件`}</span>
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
                    <span className="visually-hidden">{`${tag.memoCount}件`}</span>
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
  bg: "surface",
  borderTopColor: "border",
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
  color: "fgMuted",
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
    outlineColor: "accent",
    outlineOffset: "-2px",
  },
  _currentPage: { color: "accent", fontWeight: 600 },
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
        className={`${skipLink} visually-hidden`}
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
