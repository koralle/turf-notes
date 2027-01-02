import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

export const label = css({
  alignItems: "center",
  color: "textSecondary",
  display: "flex",
  fontSize: "meta",
  fontWeight: "bold",
  gap: "sm",
  letterSpacing: "0.02em",
  mb: "md",
});

export const hint = css({
  color: "textTertiary",
  display: "block",
  fontSize: "meta",
  lineHeight: "normal",
  mt: "sm",
  // 末尾に1文字だけ残る行を避ける（未対応ブラウザは通常折り返しのまま）。
  textWrap: "balance",
});

export const errorSpacing = css({ display: "block", mb: "sm" });

export const hiddenLabel = visuallyHidden();

/**
 * 入力欄の文字サイズ。モバイルの `1rem`（16px）は、iOS が入力欄のフォーカスで
 * ページ全体をズームしない下限。`md` 以上は段（ui）に任せる。
 * 入力欄はどれも同じ組を使う（片方だけ直すと iOS でそこだけ拡大する）。
 */
const fieldFontSize = { base: "1rem", md: "ui" } as const;

// 入力欄は紙面に沈み込む面（bgSunken）として置く（DESIGN.md の paper-sunken）。
// 境界は 3:1 を満たす borderDefault。フォーカス時のみ bgSurface へ持ち上げ、2px の accent リングを重ねる。
export const field = css({
  bg: "bgSunken",
  borderColor: "borderDefault",
  borderRadius: "sm",
  borderStyle: "solid",
  borderWidth: "1px",
  fontFamily: "inherit",
  fontSize: fieldFontSize,
  minH: { base: "44px", md: "auto" },
  minW: 0,
  py: "md",
  px: "lg",
  w: "100%",
  _hover: { borderColor: "borderStrong" },
  _focus: { bg: "bgSurface", borderColor: "accentBorder" },
  _focusVisible: {
    bg: "bgSurface",
    borderColor: "accentBorder",
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },
  _disabled: {
    bg: "bgDisabled",
    color: "textSecondary",
    cursor: "not-allowed",
  },
  // md の自動高さはマウス前提。タブレットの指では幅によらず44pxを保つ。
  _pointerCoarse: { minH: "44px" },
});

/** エラー中は欄自体も赤枠＋薄い赤地にする（エラー文の色は FieldError 側が持つ）。 */
export const fieldError = css({
  bg: "dangerSubtle",
  borderColor: "dangerBorder",
});

export const fieldStack = css({ display: "grid", gap: "sm" });

export const chipWrap = css({ display: "flex", flexWrap: "wrap", gap: "sm" });

/** _focusVisible だけではマウスで開いたときに枠の色が消えるので、_focus にも置く。 */
export const selectTrigger = css({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "sm",
  borderStyle: "solid",
  borderWidth: "1px",
  cursor: "pointer",
  display: "flex",
  fontFamily: "inherit",
  fontSize: fieldFontSize,
  gap: "sm",
  justifyContent: "space-between",
  minH: { base: "44px", md: "auto" },
  minW: 0,
  py: "md",
  px: "lg",
  textAlign: "start",
  w: "100%",
  _focus: { borderColor: "accentBorder" },
  // 枠色の差（borderDefault と accentBorder は 1.5:1 前後）だけではフォーカスが見えないので、
  // ほかの操作部品と同じリングを重ねる。
  _focusVisible: {
    borderColor: "accentBorder",
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },
  _pointerCoarse: { minH: "44px" },
});

export const selectValue = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const selectChevron = css({ color: "textTertiary", flexShrink: 0 });

export const popover = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  maxH: "240px",
  minW: "var(--trigger-width)",
  overflow: "auto",
  overscrollBehavior: "contain",
  p: "xs",
  zIndex: 10,
});

export const listBox = css({
  display: "flex",
  flexDirection: "column",
  outline: "none",
});

export const listItem = css({
  borderRadius: "sm",
  cursor: "pointer",
  fontSize: "ui",
  outline: "none",
  py: "md",
  px: "lg",
  _focus: { bg: "accentSubtle" },
  // 面の差（accentSubtle と bgSurface は 1.05〜1.15:1）だけではフォーカスが見えないので、
  // 他の操作部品と同じリングを内側に重ねる。
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _selected: { color: "accentText", fontWeight: "bold" },
});

export const dateGroup = css({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "sm",
  borderStyle: "solid",
  borderWidth: "1px",
  display: "flex",
  fontSize: fieldFontSize,
  gap: "xs",
  minH: { base: "44px", md: "auto" },
  py: "md",
  px: "lg",
  w: "100%",
  _focusWithin: { borderColor: "accentBorder", outline: "none" },
  _pointerCoarse: { minH: "44px" },
});

export const dateInput = css({
  display: "flex",
  flex: 1,
  gap: "1px",
  minWidth: 0,
});

export const dateSegment = css({
  borderRadius: "xs",
  // 素の outline はマウスで当てたときにも出るので落とし、キーボードのときだけ _focusVisible で戻す。
  outline: "none",
  p: "1px 2px",
  _focus: { bg: "accentSubtle" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "0",
  },
});

export const calendarButton = css({
  alignItems: "center",
  color: "textTertiary",
  cursor: "pointer",
  display: "flex",
  flexShrink: 0,
  justifyContent: "center",
  ml: "auto",
  minH: "24px",
  minW: "24px",
  _focusVisible: {
    color: "accentText",
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "0",
  },
  _pointerCoarse: { minH: "44px", minW: "44px" },
});

export const calendarPopover = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  overscrollBehavior: "contain",
  p: "md",
  zIndex: 10,
});

export const calendarHeader = css({
  alignItems: "center",
  display: "flex",
  gap: "sm",
  mb: "sm",
});

export const calendarHeading = css({
  flex: 1,
  fontSize: "meta",
  fontWeight: "bold",
  textAlign: "center",
});

export const calendarNav = css({
  borderRadius: "xs",
  color: "textSecondary",
  cursor: "pointer",
  fontSize: "meta",
  py: "xs",
  px: "sm",
  _focusVisible: {
    color: "accentText",
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "0",
  },
});

export const calendarGrid = css({ borderCollapse: "collapse" });

export const calendarWeekday = css({
  color: "textTertiary",
  fontSize: "meta",
  fontWeight: "normal",
  p: "hair",
  textAlign: "center",
});

export const calendarCell = css({
  borderRadius: "xs",
  cursor: "pointer",
  fontSize: "meta",
  h: "28px",
  textAlign: "center",
  w: "28px",
  // 素の outline はマウスで当てたときにも出るので落とし、キーボードのときだけ戻す。
  outline: "none",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  "&[data-disabled]": { color: "textTertiary", cursor: "default" },
  "&[data-focused]": { bg: "accentSubtle" },
  "&[data-outside-visible-range], &[data-outside-month]": {
    color: "textTertiary",
  },
  // 選択中のセルは accentSolid で塗るため、フォーカスリングを focusRing のままだと
  // 同じ段の色になり 1.00:1 で消える。塗りの上専用のリングに差し替える。
  "&[data-selected]": {
    bg: "accentSolid",
    color: "accentOnSolid",
    _focusVisible: { outlineColor: "focusRingOnSolid" },
  },
});
