import { Link, useRouterState } from "@tanstack/react-router";
import { BrandMark, Button } from "@turf-notes/ui";
import { Menu, Plus, X } from "lucide-react";
import { startTransition, useEffect, useRef, useState } from "react";
import { Dialog, Modal, ModalOverlay } from "react-aria-components";
import { css } from "styled-system/css";

import { MobileSearchButton } from "../search";
import { AccountRow } from "../sidebar/account-row";
import { MainNav } from "../sidebar/main-nav";
import { RecentTags } from "../sidebar/recent-tags";

const topBar = css({
  alignItems: "center",
  bg: "bgSurface",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  _sidebar: { display: "none" },
  flex: "0 0 auto",
  gap: "sm",
  justifyContent: "space-between",
  minH: "54px",
  px: "md",
  zIndex: 10,
});

const iconButtonStyle = css.raw({
  borderRadius: "8px",
  color: "textSecondary",
  flexShrink: 0,
  h: "44px",
  p: 0,
  w: "44px",
});

const iconButton = css(iconButtonStyle);

const headerLeading = css({
  alignItems: "center",
  display: "flex",
  gap: "xs",
  minWidth: 0,
});

const headerActions = css({
  alignItems: "center",
  display: "flex",
  gap: "xs",
});

const newMemo = css({
  alignItems: "center",
  bg: "accentSubtle",
  borderRadius: "10px",
  color: "accentText",
  display: "flex",
  flexShrink: 0,
  h: "44px",
  justifyContent: "center",
  textDecoration: "none",
  transitionDuration: "fast",
  transitionProperty: "background-color, transform",
  transitionTimingFunction: "standard",
  w: "44px",
  _active: { transform: "scale(0.97)" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _hover: { bg: "accentSubtleHover" },
});

const overlay = css({
  display: "flex",
  inset: 0,
  justifyContent: "flex-start",
  _sidebar: { display: "none" },
  // 幕もスクロールコンテナにして、背後のページへスクロールを伝えない。
  overscrollBehavior: "contain",
  overflow: "hidden",
  position: "fixed",
  zIndex: 20,
  // 幕は子のドロワーと独立させる（面ごと薄くするとドロワーまで透けて消える）。
  // アニメーションは合成だけで済む opacity にする。
  "&::before": {
    bg: "bgOverlay",
    content: '""',
    inset: 0,
    opacity: 1,
    position: "absolute",
    transitionDuration: "relaxed",
    transitionProperty: "opacity",
    transitionTimingFunction: "drawer",
  },
  "&[data-entering]::before": { opacity: 0 },
  "&[data-exiting]": {
    // 退場中は下の画面を触れるようにする（閉じた後にクリックを取り逃がさない）。
    pointerEvents: "none",
  },
  "&[data-exiting]::before": {
    opacity: 0,
    transitionDuration: "slow",
    transitionTimingFunction: "drawer",
  },
});

const drawer = css({
  bg: "bgSurface",
  borderInlineEndColor: "borderSubtle",
  borderInlineEndStyle: "solid",
  borderInlineEndWidth: "1px",
  boxShadow: "dialog",
  display: "flex",
  flexDirection: "column",
  flexShrink: 0,
  h: "100%",
  position: "relative",
  zIndex: 1,
  // ノッチ・ホームインジケータに重ならないよう、内側の余白にセーフエリアを含める。
  pb: "calc(var(--spacing-xl) + env(safe-area-inset-bottom))",
  pe: "xl",
  ps: "calc(var(--spacing-xl) + env(safe-area-inset-left))",
  pt: "calc(var(--spacing-xl) + env(safe-area-inset-top))",
  // 開閉は interaction なので keyframes ではなく transition。途中で反転しても現在地から戻る。
  // easing は即座に動き出して滑らかに減速する drawer（easeOutQuad）。
  // 開く方は relaxed、閉じる方は幕と同じ slow でゆっくり減速させる。
  transform: "translateX(0)",
  transitionDuration: "relaxed",
  transitionProperty: "transform",
  transitionTimingFunction: "drawer",
  w: "min(304px, 86vi)",
  // 影（blur 32px）ごと画面外へ抜ける距離を稼ぐ。-100% だけだと最後に影と端が
  // 画面に残ったままアンマウントされて、ちらっと残って消えるように見える。
  "&[data-entering]": { transform: "translateX(calc(-100% - 40px))" },
  "&[data-exiting]": {
    transform: "translateX(calc(-100% - 40px))",
    transitionDuration: "slow",
    transitionTimingFunction: "drawer",
  },
});

const dialog = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  outline: "none",
  overscrollBehavior: "contain",
});

const drawerHead = css({
  alignItems: "center",
  display: "flex",
  gap: "md",
  minH: "44px",
});

const brand = css({
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  gap: "md",
});

const productName = css({ fontSize: "ui", fontWeight: "bold" });

const closeButton = css(iconButtonStyle, { me: "-7px", ms: "auto" });

const drawerScroll = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  marginTop: "xl",
  minHeight: 0,
  overflow: "auto",
  overscrollBehavior: "contain",
  // 細いスクロールバー。バーの出現で行の幅が詰まらないよう、溝は常に確保する。
  scrollbarGutter: "stable",
  scrollbarWidth: "thin",
});

const DRAWER_ID = "mobile-menu-drawer";

// panda-preset の `sidebar` condition と同じ条件。全画面で唯一の 2 カラム判定。
const sidebarQuery =
  "(min-width: 48rem) and (min-height: 521px), (min-width: 48rem) and (pointer: fine)";

/**
 * モバイルのトップレベル画面（ホーム・タグ・設定）の上部バーとドロワー。
 * PC サイドバーと同じ中身を再利用し、検索はヘッダーに置く。
 */
export const MobileNav = () => {
  const [isOpen, setIsOpen] = useState(false);

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const openedPathname = useRef(pathname);

  // 回転などで 2 カラムに切り替わったら、ドロワーを残さず閉じる。
  useEffect(() => {
    const media = window.matchMedia(sidebarQuery);

    const onChange = () => {
      if (media.matches) {
        setIsOpen(false);
      }
    };

    media.addEventListener("change", onChange);

    return () => {
      media.removeEventListener("change", onChange);
    };
  }, []);

  const openMenu = () => {
    openedPathname.current = pathname;
    setIsOpen(true);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  const handleNavigate = () => {
    startTransition(() => {
      setIsOpen(false);
    });
  };

  return (
    <>
      <header className={topBar}>
        <div className={headerLeading}>
          <Button
            aria-controls={DRAWER_ID}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            aria-label="メニュー"
            className={iconButton}
            onPress={openMenu}
            variant="ghost"
          >
            <Menu aria-hidden="true" nonScalingStroke size={22} />
          </Button>
          <div className={brand}>
            <BrandMark size={26} />
            <span className={productName}>Turf Notes</span>
          </div>
        </div>
        <div className={headerActions}>
          <MobileSearchButton />
          <Link aria-label="新規メモ" className={newMemo} to="/memos/new">
            <Plus aria-hidden="true" nonScalingStroke size={20} />
          </Link>
        </div>
      </header>
      <ModalOverlay
        className={overlay}
        isDismissable
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            closeMenu();
          }
        }}
        restoreFocus={({ defaultTarget }) => {
          if (
            pathname !== openedPathname.current ||
            window.matchMedia(sidebarQuery).matches
          ) {
            return document.querySelector("#main-content");
          }

          return defaultTarget;
        }}
      >
        <Modal className={drawer}>
          <Dialog aria-label="メニュー" className={dialog} id={DRAWER_ID}>
            <div className={drawerHead}>
              <div className={brand}>
                <BrandMark size={26} />
                <span className={productName}>Turf Notes</span>
              </div>
              <Button
                aria-label="メニューを閉じる"
                className={closeButton}
                onPress={closeMenu}
                variant="ghost"
              >
                <X aria-hidden="true" nonScalingStroke size={21} />
              </Button>
            </div>
            <div className={drawerScroll}>
              <MainNav onNavigate={handleNavigate} />
              <RecentTags onNavigate={handleNavigate} />
            </div>
            <AccountRow onNavigate={handleNavigate} />
          </Dialog>
        </Modal>
      </ModalOverlay>
    </>
  );
};
