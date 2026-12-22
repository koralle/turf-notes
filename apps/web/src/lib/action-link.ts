import { css } from "styled-system/css";

/** 失敗した画面から別の画面へ移るリンク。失敗表示と router の「見つかりません」で共有する。アイコンと並べる。 */
export const actionLink = css({
  alignItems: "center",
  color: "accentText",
  display: "inline-flex",
  gap: "xs",
  textDecoration: "underline",
  verticalAlign: "baseline",
});
