import { useRouterState } from "@tanstack/react-router";
import { ViewTransition, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { MobileTabs } from "../mobile-tabs";
import { SearchProvider } from "../search";
import { Sidebar } from "../sidebar";

const shell = css({
  display: "flex",
  flexDirection: "column",
  // サイドバーが出るときだけ横並び。条件は preset の `sidebar` が正本。
  _sidebar: { flexDirection: "row" },
  // レイアウト高は svh（ツールバー表示時の安定値）。dvh はツールバーの開閉で伸縮する。
  height: "100svh",
  overflow: "hidden",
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

const mainCol = css({
  bg: "bgPage",
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  minWidth: 0,
  overflow: "auto",
});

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
    <SearchProvider>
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
    </SearchProvider>
  );
};
