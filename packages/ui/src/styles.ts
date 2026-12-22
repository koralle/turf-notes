import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

export const label = css({
  alignItems: "center",
  color: "fgMuted",
  display: "flex",
  fontSize: "0.75rem",
  fontWeight: 600,
  gap: "sm",
  letterSpacing: "0.02em",
  mb: "md",
});

export const hint = css({
  color: "fgFaint",
  display: "block",
  fontSize: "0.75rem",
  lineHeight: "normal",
  mt: "sm",
});

export const errorSpacing = css({ display: "block", mb: "sm" });

export const hiddenLabel = visuallyHidden();

// 入力欄は白い面として置く（地が canvas なので境界で区切れる）。
// 境界は 3:1 を満たす borderField。フォーカスは他の操作部品と同じ 2px の accent リング。
// 入力欄の文字は触る端末では 16px を下回らせない（iOS がフォーカス時に拡大する）。
// 高さ 44px も同じ理由で触る端末の基準。マウスでは字面に合わせて詰める。
export const field = css({
  bg: "surface",
  borderColor: "borderField",
  borderRadius: "10px",
  borderStyle: "solid",
  borderWidth: "1px",
  fontFamily: "inherit",
  fontSize: "1rem",
  minH: "44px",
  minW: 0,
  py: "md",
  px: "lg",
  w: "100%",
  _focus: { borderColor: "accent" },
  _focusVisible: {
    borderColor: "accent",
    outline: "2px solid",
    outlineColor: "accent",
    outlineOffset: "1px",
  },
  _pointerFine: { fontSize: "0.875rem", minH: "auto" },
});

export const fieldStack = css({ display: "grid", gap: "sm" });

export const chipWrap = css({ display: "flex", flexWrap: "wrap", gap: "sm" });

/** _focusVisible だけではマウスで開いたときに枠の色が消えるので、_focus にも置く。 */
export const selectTrigger = css({
  alignItems: "center",
  bg: "surface",
  borderColor: "borderField",
  borderRadius: "10px",
  borderStyle: "solid",
  borderWidth: "1px",
  cursor: "pointer",
  display: "flex",
  fontFamily: "inherit",
  fontSize: "1rem",
  gap: "sm",
  justifyContent: "space-between",
  minH: "44px",
  minW: 0,
  py: "md",
  px: "lg",
  textAlign: "left",
  w: "100%",
  _focus: { borderColor: "accent", outline: "none" },
  _focusVisible: { borderColor: "accent", outline: "none" },
  _pointerFine: { fontSize: "0.875rem", minH: "auto" },
});

export const selectValue = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const selectChevron = css({ color: "fgFaint", flexShrink: 0 });

export const popover = css({
  bg: "surface",
  borderColor: "border",
  borderRadius: "12px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 8px 24px rgb(0 0 0 / 0.12)",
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
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "0.875rem",
  outline: "none",
  py: "md",
  px: "lg",
  _focus: { bg: "accentSubtle" },
  _selected: { color: "accent", fontWeight: 600 },
});

export const dateGroup = css({
  alignItems: "center",
  bg: "surface",
  borderColor: "borderField",
  borderRadius: "10px",
  borderStyle: "solid",
  borderWidth: "1px",
  display: "flex",
  fontSize: "1rem",
  gap: "xs",
  minH: "44px",
  py: "md",
  px: "lg",
  w: "100%",
  _focusWithin: { borderColor: "accent", outline: "none" },
  _pointerFine: { fontSize: "0.875rem", minH: "auto" },
});

export const dateInput = css({
  display: "flex",
  flex: 1,
  gap: "1px",
  minWidth: 0,
});

export const dateSegment = css({
  borderRadius: "3px",
  p: "1px 2px",
  _focus: { bg: "accentSubtle", outline: "none" },
});

export const calendarButton = css({
  alignItems: "center",
  color: "fgFaint",
  cursor: "pointer",
  display: "flex",
  flexShrink: 0,
  justifyContent: "center",
  ml: "auto",
  minH: "24px",
  minW: "24px",
  _focusVisible: { color: "accent", outline: "none" },
  _pointerCoarse: { minH: "44px", minW: "44px" },
});

export const calendarPopover = css({
  bg: "surface",
  borderColor: "border",
  borderRadius: "12px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 8px 24px rgb(0 0 0 / 0.12)",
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
  fontSize: "0.75rem",
  fontWeight: 600,
  textAlign: "center",
});

export const calendarNav = css({
  borderRadius: "4px",
  color: "fgMuted",
  cursor: "pointer",
  fontSize: "0.625rem",
  minH: "24px",
  minW: "24px",
  py: "xs",
  px: "sm",
  _focusVisible: { color: "accent", outline: "none" },
  _pointerCoarse: { minH: "44px", minW: "44px" },
});

export const calendarGrid = css({ borderCollapse: "collapse" });

export const calendarWeekday = css({
  color: "fgFaint",
  fontSize: "0.625rem",
  fontWeight: "normal",
  p: "2px",
  textAlign: "center",
});

export const calendarCell = css({
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "0.75rem",
  h: "28px",
  textAlign: "center",
  w: "28px",
  // 7列 x 44px は 320px の画面に入らないので、触る端末では 40px まで広げる。
  _pointerCoarse: { h: "40px", w: "40px" },
  _focus: { outline: "none" },
  "&[data-disabled]": { color: "fgFaint", cursor: "default" },
  "&[data-focused]": { bg: "accentSubtle" },
  "&[data-outside-visible-range], &[data-outside-month]": { color: "fgFaint" },
  "&[data-selected]": { bg: "accent", color: "#fff" },
});
