import { css } from "styled-system/css";

/** フォールバックの枠。読み込み中・失敗・見つからないで同じ見た目にする。 */
export const fallbackBox = css({
  color: "fgMuted",
  display: "block",
  fontSize: "13px",
  p: "40px",
  textAlign: "center",
});

/** 枠の中に置く、リンクに見えるボタン。 */
export const fallbackAction = css({
  bg: "transparent",
  border: "none",
  color: "accent",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "inherit",
  p: 0,
  textDecoration: "underline",
});
