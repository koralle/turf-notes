import { css } from "styled-system/css";

/** チップの見た目。編集画面では RAC の Tag にも同じものを使う。 */
export const tagChipClass = css({
  alignItems: "center",
  bg: "surfaceSubtle",
  borderRadius: "999px",
  color: "fgOnSubtle",
  display: "inline-flex",
  fontSize: "11px",
  gap: "5px",
  px: "8px",
  py: "2px",
});

export const tagDotClass = css({
  borderRadius: "999px",
  flex: "0 0 5px",
  h: "5px",
  w: "5px",
});
