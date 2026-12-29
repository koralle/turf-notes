import { css } from "styled-system/css";

export const topBar = css({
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

export const iconButton = css(iconButtonStyle);

export const headerLeading = css({
  alignItems: "center",
  display: "flex",
  gap: "xs",
  minWidth: 0,
});

export const headerActions = css({
  alignItems: "center",
  display: "flex",
  gap: "xs",
});

export const newMemo = css({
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

export const overlay = css({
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

export const drawer = css({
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
  pb: "calc(var(--spacing-xl) + env(safe-area-inset-bottom, 0px))",
  pe: "xl",
  ps: "calc(var(--spacing-xl) + env(safe-area-inset-left, 0px))",
  pt: "calc(var(--spacing-xl) + env(safe-area-inset-top, 0px))",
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

export const dialog = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  outline: "none",
  overscrollBehavior: "contain",
});

export const drawerHead = css({
  alignItems: "center",
  display: "flex",
  gap: "md",
  minH: "44px",
});

export const brand = css({
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  gap: "md",
  minWidth: 0,
});

export const productName = css({
  fontSize: "ui",
  fontWeight: "bold",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const closeButton = css(iconButtonStyle, { me: "-7px", ms: "auto" });

export const drawerScroll = css({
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

export const DRAWER_ID = "mobile-menu-drawer";
