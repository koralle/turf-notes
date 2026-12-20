import { css } from "styled-system/css";

/**
 * チップの並びに置く「タグを追加」。角丸と字の大きさはタグのチップに揃え、
 * 色だけアクセントの淡色にして操作だと分からせる（塗りつぶしの保存ボタンほど強くしない）。
 * 触れる高さは指に合わせてチップより大きくとる。
 */
export const trigger = css({
  alignItems: "center",
  bg: "accentSubtle",
  borderRadius: "999px",
  color: "accent",
  cursor: "pointer",
  display: "inline-flex",
  flexShrink: 0,
  fontSize: "11px",
  fontWeight: 600,
  gap: "3px",
  minH: { base: "32px", md: "26px" },
  px: "9px",
  _focusVisible: { outline: "2px solid", outlineColor: "accent" },
  _hover: { bg: "accent", color: "#fff" },
});

export const root = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
});

export const searchSlot = css({ display: "grid", gap: "4px", pb: "8px" });

export const searchError = css({ color: "danger", fontSize: "11.5px" });

export const createRow = css({
  alignItems: "center",
  borderBottomColor: "border",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  gap: "6px",
});

export const createButton = css({
  alignItems: "center",
  color: "accent",
  cursor: "pointer",
  display: "flex",
  flex: 1,
  fontSize: "12.5px",
  gap: "4px",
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
  gap: "8px",
  minH: "44px",
  px: "6px",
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

export const empty = css({ color: "fgFaint", fontSize: "12px", py: "12px" });

/** 画面の中央に置く。トリガーの位置に合わせる Popover だと、rail の端で切れる。 */
export const overlay = css({
  alignItems: "center",
  bg: "rgb(0 0 0 / 0.2)",
  display: "flex",
  inset: 0,
  justifyContent: "center",
  p: "16px",
  position: "fixed",
  zIndex: 30,
});

export const header = css({
  alignItems: "center",
  display: "flex",
  gap: "8px",
  justifyContent: "space-between",
  pb: "8px",
});

/** 見出しは typography だけ。Sheet では単独で縦に伸びてしまうので flex を持たせない。 */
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
  h: "32px",
  justifyContent: "center",
  ml: "auto",
  w: "32px",
  _focusVisible: { outline: "2px solid", outlineColor: "accent" },
  _hover: { bg: "accentSubtle" },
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
  gap: "8px",
  maxH: "80dvh",
  minHeight: 0,
  overflow: "hidden",
  p: "12px",
  w: "340px",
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

export const backdrop = css({ bg: "rgb(0 0 0 / 0.32)" });

/**
 * 高さは中身に合わせる（上限はリスト側の maxH）。snapPoints は中身の高さが基準になるため、
 * この形では detent が決まらず、開いた瞬間に全開か画面外のどちらかになる。
 */
export const sheet = css({
  bg: "surface",
  borderTopLeftRadius: "16px",
  borderTopRightRadius: "16px",
  maxH: "80dvh",
  overflow: "hidden",
  w: "100%",
  "&[data-entering]": {
    animationDuration: "slow",
    animationFillMode: "backwards",
    animationName: "enter",
    animationTimingFunction: "drawer",
  },
  "&[data-exiting]": {
    animationDuration: "faster",
    animationFillMode: "backwards",
    animationName: "exit",
    animationTimingFunction: "exit",
  },
});

export const sheetContent = css({
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  minHeight: 0,
  p: "14px 16px calc(14px + env(safe-area-inset-bottom))",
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
