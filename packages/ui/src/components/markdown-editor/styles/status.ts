import { css } from "styled-system/css";

/** 無効状態の理由を一行で示す。 */
export const readonlyNote = css({
  color: "textSecondary",
  fontSize: "meta",
  m: 0,
  px: { base: "xl", md: "3xl" },
  pt: "md",
});

/** 本文欄の外に出す検証エラー。 */
export const editorError = css({
  mb: "md",
  mt: "sm",
  px: { base: "xl", md: "3xl" },
});

/** IME 変換中に書式を変更できないことを示す。ツールバー右上に重ねる。 */
export const composingNotice = css({
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "sm",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  color: "textSecondary",
  fontSize: "meta",
  lineHeight: "normal",
  px: "sm",
  py: "xs",
  position: "absolute",
  right: "xl",
  // PC のツールバー（高さ 57px・右上に Undo/Redo）は _sidebar で出るので、その下に置く。
  // モバイルは下端のドックに隠れない本文上端の右側（ドックは下端のみ）。
  top: {
    base: "var(--spacing-xl)",
    _sidebar: "calc(3.5rem + var(--spacing-md))",
  },
  zIndex: 20,
});

/** SSR 時の静的な placeholder。 */
export const ssrFallback = css({
  color: "textTertiary",
  flex: 1,
  p: "xl",
  whiteSpace: "pre-wrap",
});
