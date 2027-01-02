import { css } from "styled-system/css";

/** SSR 時の静的な placeholder。余白は `.ProseMirror` と揃え、editor 生成時に文字が動かないようにする。 */
export const ssrFallback = css({
  color: "textTertiary",
  flex: 1,
  marginInline: "lg",
  px: "xs",
  py: "md",
  whiteSpace: "pre-wrap",
});
