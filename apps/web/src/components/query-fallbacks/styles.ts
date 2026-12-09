import { css } from "styled-system/css";

/** フォールバックの枠。アプリ側に残る ReadError / MissingMemo が使う。 */
export const fallbackBox = css({
  color: "muted",
  display: "block",
  fontSize: "13px",
  p: "40px",
  textAlign: "center",
});
