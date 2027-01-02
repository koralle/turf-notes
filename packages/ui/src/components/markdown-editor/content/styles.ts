import { css } from "styled-system/css";

/** 本文エディタの内容領域。root の中でツールバーの下の残り高さいっぱいに広げる。 */
export const contentShell = css({
  display: "flex",
  flex: "1",
  flexDirection: "column",
  minHeight: 0,
});

/** TipTap の EditorContent が描くラッパー。ProseMirror を残り高さいっぱいに広げる。 */
export const contentArea = css({
  flex: "1",
  minHeight: 0,
});
