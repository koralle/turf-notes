import { css } from "styled-system/css";

// コマンドパレットの配置。画面の上寄りに置く。
// 幕もモーダルもスクロールさせない。背景と候補の両方が動くと入力欄を見失う。
export const overlay = css({
  alignItems: "flex-start",
  bg: "bgOverlay",
  display: "flex",
  inset: 0,
  justifyContent: "center",
  overflow: "clip",
  px: { base: "md", md: "xl" },
  py: { base: "md", md: "xl" },
  position: "fixed",
  zIndex: 30,
});

export const panel = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "14px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "dialog",
  display: "flex",
  flexDirection: "column",
  // 初期状態や0件でも、幕の余白を引いた高さまで Viewport いっぱいを使う。
  h: {
    base: "calc(100dvh - var(--spacing-xl))",
    md: "calc(100dvh - var(--spacing-4xl))",
  },
  // スマホは幕の内側いっぱい（左右 md）。広い画面では Viewport の 60% を上限にする。
  maxW: { base: "100%", md: "60vi" },
  minHeight: 0,
  overflow: "hidden",
  w: "100%",
  "&[data-entering]": {
    animationDuration: "moderate",
    animationFillMode: "backwards",
    animationName: "enter",
    animationTimingFunction: "enter",
  },
  "&[data-exiting]": {
    animationDuration: "faster",
    animationFillMode: "backwards",
    animationName: "exit",
    animationTimingFunction: "exit",
  },
});

export const dialog = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  outline: "none",
});

export const body = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  outline: "none",
});

export const searchRow = css({
  alignItems: "center",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  flexShrink: 0,
  gap: "md",
  px: "xl",
  py: "lg",
});

// フォーカスリングは虫眼鏡・入力欄・クリアをまとめて囲む（入力欄だけに付けない）。
export const field = css({
  alignItems: "center",
  bg: "bgPage",
  boxSizing: "border-box",
  borderColor: "borderDefault",
  borderRadius: "10px",
  borderStyle: "solid",
  borderWidth: "1px",
  display: "flex",
  flex: 1,
  gap: "md",
  h: "52px",
  px: "lg",
  py: "0",
  transitionDuration: "fast",
  transitionProperty: "border-color, outline-color",
  transitionTimingFunction: "standard",
  _focusWithin: {
    borderColor: "accentBorder",
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },
});

export const closeButton = css({
  borderRadius: "10px",
  color: "textTertiary",
  flexShrink: 0,
  h: "52px",
  p: 0,
  w: "52px",
});

export const icon = css({
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
});

export const searchInput = css({
  bg: "transparent",
  border: "none",
  color: "textPrimary",
  flex: 1,
  fontFamily: "inherit",
  // 虫眼鏡・クリアより主役。段は subhead（16〜18px）で、モバイルでも iOS の自動ズーム下限を超える。
  fontSize: "subhead",
  minWidth: 0,
  outline: "none",
  p: 0,
  // クリアは自前のボタンに1つだけ置く。ブラウザ標準の検索クリア（×）は消す。
  "&::-webkit-search-cancel-button": {
    appearance: "none",
    display: "none",
  },
  _placeholder: { color: "textSecondary" },
});

export const clearButton = css({
  borderRadius: "6px",
  color: "textTertiary",
  flexShrink: 0,
  h: { base: "44px", md: "36px" },
  p: 0,
  w: { base: "44px", md: "36px" },
  _pointerCoarse: { h: "44px", w: "44px" },
});

// 行間は spacing トークン（lg）と同じ値。Virtualizer には数値で渡す。
export const ROW_GAP = 12;
const ROW_ESTIMATE_HEIGHT = 132;

export const estimateRow = () => ROW_ESTIMATE_HEIGHT;

// 余白はスクロール容器の外側に置く。中に置くとスクロールで上端・下端に
// カードが接してしまうため、常に検索欄とモーダル端から離す。
export const results = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  // 上下の余白はスクロール容器の外に置く。左右の余白は行が持つので、
  // スクロールバーはモーダルの右端に出る（コンテンツの上に重ならない）。
  py: "xl",
});

export const scroll = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  overflowAnchor: "none",
  overflowY: "auto",
  overscrollBehavior: "contain",
});

// 非 ready の表示は結果領域の中央へ置く。auto マージンは余白が足りるときだけ
// 中央に寄せ、はみ出すときは上端から始めるので、長い文言や拡大時も切れない。
export const stateBox = css({
  alignItems: "center",
  alignSelf: "center",
  display: "flex",
  flexDirection: "column",
  flexShrink: 0,
  gap: "xl",
  m: "auto",
  maxW: "100%",
  px: "xl",
  py: "2xl",
  textAlign: "center",
});

export const stateIcon = css({
  alignItems: "center",
  bg: "bgPage",
  borderColor: "borderSubtle",
  borderRadius: "999px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "card",
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
  h: "56px",
  justifyContent: "center",
  w: "56px",
});

export const stateIconDanger = css({ color: "dangerText" });

export const stateSpinner = css({
  animationDuration: "1s",
  animationIterationCount: "infinite",
  animationName: "spin",
  animationTimingFunction: "linear",
});

export const stateText = css({
  display: "flex",
  flexDirection: "column",
  gap: "md",
  maxW: "36em",
  textAlign: "center",
});

export const stateTitle = css({
  color: "textPrimary",
  fontSize: "prose",
  fontWeight: "bold",
  lineHeight: "snug",
  m: 0,
  overflowWrap: "anywhere",
});

export const stateDescription = css({
  color: "textSecondary",
  fontSize: "ui",
  lineHeight: "loose",
  m: 0,
  overflowWrap: "anywhere",
  textStyle: "body",
});

export const stateActions = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: "lg",
  justifyContent: "center",
});

export const list = css({
  flexShrink: 0,
  listStyle: "none",
  m: 0,
  p: 0,
  position: "relative",
  w: "100%",
});

export const row = css({
  left: "xl",
  position: "absolute",
  right: "xl",
  top: 0,
});

// 一覧の行をそのまま入れる器。選択状態は中身のカードを一覧のホバーと同じ面へ寄せる。
export const option = css({
  bg: "transparent",
  border: "none",
  borderRadius: "14px",
  cursor: "pointer",
  display: "block",
  p: 0,
  textAlign: "left",
  "&[data-active] > *": {
    bg: "bgHover",
    borderColor: "accentBorder",
    boxShadow: "lift",
  },
  "@media (forced-colors: active)": {
    "&[data-active]": {
      outlineColor: "[CanvasText]",
      outlineStyle: "solid",
      outlineWidth: "2px",
    },
  },
});

export const footer = css({
  alignItems: "center",
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: "flex",
  flexShrink: 0,
  gap: "lg",
  px: "xl",
  py: "md",
});

export const keyHints = css({
  alignItems: "center",
  color: "textTertiary",
  display: "flex",
  flexWrap: "wrap",
  fontSize: "meta",
  gap: "md",
  _pointerCoarse: { display: "none" },
});

export const keyGroup = css({
  alignItems: "center",
  display: "inline-flex",
  gap: "xs",
});

export const key = css({
  bg: "bgPage",
  borderColor: "borderSubtle",
  borderRadius: "4px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textSecondary",
  fontFamily: "inherit",
  fontSize: "meta",
  px: "xs",
  py: "hair",
});

export const footerActionSlot = css({ ms: "auto" });
