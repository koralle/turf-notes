import { css } from "styled-system/css";

/** 無効状態の理由を一行で示す。 */
export const readonlyNote = css({
  color: "textSecondary",
  fontSize: "meta",
  m: 0,
  px: "xl",
  pt: "md",
});

/** 本文欄の外に出す検証エラー。 */
export const editorError = css({
  mb: "md",
  mt: "sm",
  px: "xl",
});

/** SSR 時の静的な placeholder。 */
export const ssrFallback = css({
  color: "textTertiary",
  flex: 1,
  p: "xl",
  whiteSpace: "pre-wrap",
});
