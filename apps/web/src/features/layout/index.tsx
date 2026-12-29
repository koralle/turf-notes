import { useRouterState } from "@tanstack/react-router";
import { ViewTransition, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { MobileNav } from "../mobile-nav";
import { SearchProvider } from "../search";
import { Sidebar } from "../sidebar";
import { useLiveAnnouncement } from "./live-announcement";

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    /** シェルの上部バー（≒ メインのナビ）を出す画面か。 */
    topBar?: boolean;
  }
}

const shell = css({
  display: "flex",
  flexDirection: "column",
  // サイドバーが出るときだけ横並び。条件は preset の `sidebar` が正本。
  _sidebar: { flexDirection: "row" },
  // dvh はブラウザ UI やソフトウェアキーボードの伸縮に追従する。
  height: "100dvh",
  overflow: "hidden",
});

// 既定は読み上げ用にだけ残し（visuallyHidden と同じ）、フォーカスで初めて見える。
// 隠れている間の position / clip / 幅 / 高さ / 余白 は srOnly が持っている。
// _focusVisible は疑似クラス分だけ詳細度が高いので、ここで打ち消せば
// スタイルシートの並び順に依らずに見える状態になる。
const skipLink = css(visuallyHidden.raw(), {
  left: "calc(var(--spacing-lg) + env(safe-area-inset-left, 0px))",
  top: "calc(var(--spacing-lg) + env(safe-area-inset-top, 0px))",
  zIndex: 50,
  _focusVisible: {
    alignItems: "center",
    bg: "bgSurface",
    borderColor: "accentBorder",
    borderRadius: "8px",
    borderStyle: "solid",
    borderWidth: "2px",
    boxShadow: "lift",
    clip: "auto",
    color: "textPrimary",
    display: "inline-flex",
    fontSize: "ui",
    fontWeight: "bold",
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

// status bar の領域をヘッダーの面で塗る。余白の確保は shell の padding が担う。
const safeAreaTop = css({
  bg: "bgSurface",
  h: "env(safe-area-inset-top, 0px)",
  insetInline: 0,
  pointerEvents: "none",
  position: "fixed",
  top: 0,
  zIndex: 5,
  _sidebar: { display: "none" },
});

const mainCol = css({
  bg: "bgPage",
  containerType: "inline-size",
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  minWidth: 0,
  overflow: "auto",
  // sticky なヘッダー（約 57px）とモバイル保存バー（約 99px）にフォーカスが隠れないようにする。
  scrollPaddingBottom: "7rem",
  scrollPaddingTop: "4rem",
});

export const AppShell = ({ children }: { children: ReactNode }) => {
  const announcement = useLiveAnnouncement();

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

  // 上部バーを出す画面はルート側の宣言を正本にする（経路の追加でここを直し忘れない）。
  const isTopLevel = useRouterState({
    select: (state) =>
      state.matches.some((match) => match.staticData?.topBar === true),
  });

  return (
    <SearchProvider>
      <div
        className={shell}
        style={{
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
          paddingTop: "env(safe-area-inset-top, 0px)",
          paddingLeft: "env(safe-area-inset-left, 0px)",
          paddingRight: "env(safe-area-inset-right, 0px)",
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
        {announcement === "" ? null : (
          <output aria-atomic="true" className={visuallyHidden()}>
            {announcement}
          </output>
        )}
        <div aria-hidden="true" className={safeAreaTop} />
        <Sidebar />
        {isTopLevel ? <MobileNav /> : null}
        <main className={mainCol} id="main-content" ref={mainRef} tabIndex={-1}>
          <ViewTransition default="none" enter="auto" exit="auto">
            {children}
          </ViewTransition>
        </main>
      </div>
    </SearchProvider>
  );
};
