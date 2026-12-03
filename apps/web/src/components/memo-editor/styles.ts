import { css } from "styled-system/css";

/** 複数のセクションで使う入力欄まわりのスタイル。 */
export const label = css({
  color: "faint",
  fontSize: "10px",
  letterSpacing: "0.1em",
  mb: "7px",
  textTransform: "uppercase",
});

export const hint = css({ color: "faint", fontSize: "10.5px", mt: "6px" });

export const field = css({
  borderColor: "line",
  borderRadius: "6px",
  borderStyle: "solid",
  borderWidth: "1px",
  fontFamily: "inherit",
  fontSize: { base: "16px", md: "13px" },
  minH: { base: "44px", md: "auto" },
  minW: 0,
  p: "7px 9px",
  w: "100%",
});

export const fieldStack = css({ display: "grid", gap: "6px" });

export const chipWrap = css({ display: "flex", flexWrap: "wrap", gap: "6px" });

export const actionLink = css({
  alignItems: "center",
  color: "muted",
  cursor: "pointer",
  display: "flex",
  fontSize: { base: "13px", md: "11.5px" },
  minH: { base: "40px", md: "auto" },
  mt: "8px",
  textAlign: "left",
  textDecoration: "underline",
  w: "100%",
});

/** ポップオーバーの器。余白だけ用途ごとに足す（Select と DatePicker で共有）。 */
export const popover = css({
  bg: "panel",
  borderColor: "line",
  borderRadius: "8px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 8px 24px rgb(0 0 0 / 0.1)",
  zIndex: 10,
});

/** 選択のポップオーバーはトリガーと同じ幅を下回らない（Popover が入れる変数）。 */
export const listPopover = css({ minW: "var(--trigger-width)", p: "4px" });

export const listBox = css({
  display: "grid",
  gap: "2px",
  maxH: "240px",
  outline: "none",
  overflowY: "auto",
});

export const listItem = css({
  borderRadius: "4px",
  cursor: "pointer",
  fontSize: "12.5px",
  outline: "none",
  px: "8px",
  py: "5px",
  "&[data-focused]": { bg: "chip" },
  "&[data-selected]": { color: "accent", fontWeight: "bold" },
});

/** Select のトリガー。`field` の枠に中身の並びを足す。 */
export const selectButton = css({
  alignItems: "center",
  bg: "panel",
  color: "ink",
  cursor: "pointer",
  display: "flex",
  gap: "4px",
  justifyContent: "space-between",
  textAlign: "left",
  _focusVisible: {
    outlineColor: "accent",
    outlineOffset: "2px",
    outlineStyle: "solid",
    outlineWidth: "2px",
  },
});

export const selectValue = css({
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  "&[data-placeholder]": { color: "faint" },
});
