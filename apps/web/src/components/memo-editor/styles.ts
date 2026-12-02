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
