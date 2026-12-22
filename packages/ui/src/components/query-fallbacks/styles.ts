import { css } from "styled-system/css";

/** フォールバックの枠。読み込み中・失敗・見つからないで同じ見た目にする。 */
export const fallbackBox = css({
  color: "textSecondary",
  display: "block",
  fontSize: "0.8125rem",
  p: "4xl",
  textAlign: "center",
});

/** 読み込み中の行の器。一覧の行と同じ高さの箱を並べ、置き換わっても位置が跳ねないようにする。 */
export const skeletonWrap = css({
  display: "flex",
  flexDirection: "column",
  gap: "lg",
  py: "sm",
});

export const skeletonRow = css({
  bg: "bgSunken",
  borderRadius: "14px",
  minH: "120px",
});

/** 枠の中に置く、リンクに見えるボタン。アイコンと文字を1行に並べる。 */
export const fallbackAction = css({
  alignItems: "center",
  bg: "transparent",
  display: "inline-flex",
  gap: "xs",
  verticalAlign: "baseline",
  border: "none",
  color: "accentText",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "inherit",
  p: 0,
  textDecoration: "underline",
});
