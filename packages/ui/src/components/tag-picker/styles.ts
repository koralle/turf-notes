import { css } from "styled-system/css";

/**
 * チップの並びに置く「タグを追加」。塗りつぶしピルだとタグ自体に見えるため、
 * 透明地＋枠線の角丸ボタンにして、全幅行と合わせて「追加」だと分かる形にする。
 * 触れる高さは指に合わせてチップより大きくとる。
 */
export const trigger = css({
  alignItems: "center",
  bg: "transparent",
  borderColor: "accent",
  borderRadius: "8px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "accent",
  cursor: "pointer",
  display: "inline-flex",
  flexBasis: "100%",
  flexShrink: 0,
  fontSize: "12.5px",
  fontWeight: 600,
  gap: "sm",
  justifyContent: "center",
  minH: { base: "44px", md: "36px" },
  px: "lg",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "accent",
    outlineOffset: "1px",
  },
  _hover: { bg: "accentSubtle" },
  _pointerCoarse: { minH: "44px" },
});

/** トリガーのラベル。字面の中心がボタン中央に来るよう行高と微調整をする。 */
export const triggerLabel = css({
  lineHeight: "1",
  transform: "translateY(1px)",
});

export const root = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
});

export const searchSlot = css({ display: "grid", gap: "xs", pb: "lg" });

export const searchError = css({ color: "danger", fontSize: "11.5px" });

export const createRow = css({
  alignItems: "center",
  borderBottomColor: "border",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  gap: "sm",
});

export const createButton = css({
  alignItems: "center",
  color: "accent",
  cursor: "pointer",
  display: "flex",
  flex: 1,
  fontSize: "12.5px",
  gap: "xs",
  minH: "44px",
  minWidth: 0,
  textAlign: "left",
});

export const createLabel = css({
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const kindSlot = css({ flex: "0 0 92px", w: "92px" });

/** リストだけがスクロールする（シートは下の「完了」を残す）。 */
export const list = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  maxH: "min(280px, 45dvh)",
  minHeight: 0,
  overflowY: "auto",
  overscrollBehavior: "contain",
});

export const row = css({
  alignItems: "center",
  borderRadius: "6px",
  cursor: "pointer",
  display: "flex",
  gap: "md",
  minH: "44px",
  px: "sm",
  w: "100%",
  "&:hover": { bg: "accentSubtle" },
  "&:focus-within": { outline: "2px solid", outlineColor: "accent" },
});

export const box = css({
  alignItems: "center",
  borderColor: "border",
  borderRadius: "4px",
  borderStyle: "solid",
  borderWidth: "1px",
  display: "flex",
  flex: "0 0 18px",
  h: "18px",
  justifyContent: "center",
  w: "18px",
});

export const boxChecked = css({
  bg: "accent",
  borderColor: "accent",
  color: "#fff",
});

export const name = css({
  flex: 1,
  fontSize: "13px",
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const empty = css({ color: "fgFaint", fontSize: "12px", py: "lg" });

/** 画面の中央に置く。トリガーの位置に合わせる Popover だと、rail の端で切れる。 */
export const overlay = css({
  alignItems: "center",
  bg: "rgb(0 0 0 / 0.2)",
  display: "flex",
  inset: 0,
  justifyContent: "center",
  overscrollBehavior: "contain",
  p: "xl",
  position: "fixed",
  zIndex: 30,
});

export const header = css({
  alignItems: "center",
  display: "flex",
  gap: "md",
  justifyContent: "space-between",
  pb: "lg",
});

/** Dialog の内側。見出し・中身・完了の間隔はここで取る（パネルの gap はセクションに効かない）。 */
export const dialogBody = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  gap: "lg",
  minHeight: 0,
});

/** 見出しは typography だけ。 flex を持たせない（Dialog の内側で縦に伸びてしまう）。 */
export const title = css({
  fontSize: "13px",
  fontWeight: 600,
  m: 0,
});

export const closeButton = css({
  alignItems: "center",
  borderRadius: "6px",
  color: "fgMuted",
  cursor: "pointer",
  display: "flex",
  flexShrink: 0,
  h: { base: "44px", md: "32px" },
  justifyContent: "center",
  ml: "auto",
  w: { base: "44px", md: "32px" },
  _focusVisible: { outline: "2px solid", outlineColor: "accent" },
  _hover: { bg: "accentSubtle" },
  _pointerCoarse: { h: "44px", w: "44px" },
});

export const panel = css({
  bg: "surface",
  borderColor: "border",
  borderRadius: "12px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 12px 32px rgb(0 0 0 / 0.16)",
  display: "flex",
  flexDirection: "column",
  gap: "lg",
  maxH: "80dvh",
  minHeight: 0,
  overflow: "hidden",
  p: "xl",
  // 画面幅に対して相対的に決め、上限で頭打ちにする。
  w: "min(440px, calc(100vi - 32px))",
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

/** モーダルの中身の器。検索・候補・作成をここで完結させる。 */
export const inlineRoot = css({
  display: "grid",
  gap: "lg",
  w: "100%",
});

/**
 * 候補・一覧だけをスクロールする領域。検索欄は外に置き、フォーカスリングが
 * スクロール容器の端で切れないよう、内側にリング分の余白を取りつつ負マージンで相殺する。
 */
export const inlineScroll = css({
  display: "grid",
  gap: "lg",
  // padding（sm）との相殺ペアなので同じ rem で書く。
  margin: "-0.375rem",
  minHeight: 0,
  overflowY: "auto",
  overscrollBehavior: "contain",
  padding: "sm",
});

export const inlineLabel = css({
  color: "fgFaint",
  fontSize: "11px",
  fontWeight: 600,
});

/** 候補チップ。付いているチップと同じ行に収まる大きさで、押したら即付く。 */
export const suggestionChip = css({
  alignItems: "center",
  bg: "surfaceSubtle",
  borderColor: "border",
  borderRadius: "999px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "fg",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "11.5px",
  gap: "xs",
  minH: "32px",
  px: "md",
  _focusVisible: { outline: "2px solid", outlineColor: "accent" },
  _hover: { bg: "accentSubtle", borderColor: "accent" },
  _pointerCoarse: { minH: "44px" },
});

export const suggestionWrap = css({
  display: "flex",
  flexWrap: "wrap",
  gap: "md",
});

/** 入力中の候補行。行全体がボタンで、選択中は ✓ と色で示す。 */
export const resultRow = css({
  alignItems: "center",
  borderRadius: "6px",
  color: "fg",
  cursor: "pointer",
  display: "flex",
  gap: "md",
  minH: "44px",
  px: "sm",
  textAlign: "left",
  w: "100%",
  _focusVisible: { outline: "2px solid", outlineColor: "accent" },
  _hover: { bg: "accentSubtle" },
  "&[data-selected]": { bg: "accentSubtle", color: "accent" },
});

/** インラインの新規作成行。塗りボタンと種類セレクタを1行に並べる。 */
export const inlineCreateRow = css({
  alignItems: "center",
  display: "flex",
  gap: "sm",
});

export const inlineCreateButton = css({
  alignItems: "center",
  bg: "accentSubtle",
  borderRadius: "8px",
  color: "accent",
  cursor: "pointer",
  display: "flex",
  flex: 1,
  fontSize: "12.5px",
  fontWeight: 600,
  gap: "xs",
  minH: "44px",
  minWidth: 0,
  px: "lg",
  textAlign: "left",
  _focusVisible: { outline: "2px solid", outlineColor: "accent" },
  _hover: { bg: "accent", color: "#fff" },
});

/** 作成ボタンの名前。見切れさせず、長い名前は折り返す。 */
export const inlineCreateLabel = css({ minWidth: 0 });

/** 作成ボタンの下に種類セレクタを置く縦積み。作成ボタンと完了ボタンを分離する。 */
export const createStack = css({
  display: "flex",
  flexDirection: "column",
  gap: "md",
});

/** 候補の種類セレクタ。ラベルの横で残りの幅を使う。 */
export const candidateKindSlot = css({
  flex: "1 1 auto",
  maxW: "168px",
  minW: 0,
});

export const doneButton = css({
  alignItems: "center",
  bg: "accent",
  border: "none",
  borderRadius: "10px",
  color: "#fff",
  cursor: "pointer",
  display: "flex",
  flexShrink: 0,
  fontSize: "15px",
  fontWeight: "600",
  h: "48px",
  justifyContent: "center",
  w: "100%",
});

/** 本文候補チップの器。付与ボタンと×を内包するので pill は span 側に持たせる。 */
export const candidateChip = css({
  alignItems: "center",
  bg: "surfaceSubtle",
  borderColor: "border",
  borderRadius: "999px",
  borderStyle: "solid",
  borderWidth: "1px",
  display: "inline-flex",
  overflow: "hidden",
});

export const candidateMain = css({
  alignItems: "center",
  color: "fg",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "11.5px",
  gap: "xs",
  minH: "32px",
  px: "md",
  _focusVisible: { outline: "2px solid", outlineColor: "accent" },
  _hover: { bg: "accentSubtle" },
  _pointerCoarse: { minH: "44px" },
});

export const candidateDismiss = css({
  alignItems: "center",
  color: "fgFaint",
  cursor: "pointer",
  display: "inline-flex",
  h: "32px",
  justifyContent: "center",
  w: "24px",
  _pointerCoarse: { h: "44px", w: "44px" },
  _focusVisible: { outline: "2px solid", outlineColor: "accent" },
  _hover: { color: "danger" },
});

/** 付いているタグの名前部分（ボタンではないのでポインタ/ホバーは付けない）。 */
export const attachedLabel = css({
  alignItems: "center",
  display: "inline-flex",
  fontSize: "11.5px",
  gap: "xs",
  minH: "32px",
  px: "md",
});
