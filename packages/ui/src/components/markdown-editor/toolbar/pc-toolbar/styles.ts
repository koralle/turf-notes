import { css } from "styled-system/css";

/** PC のツールバー。紙面に直に置き、罫線は紙面いっぱいに引く（字頭は内側の余白で揃える）。 */
export const desktopToolbar = css({
  alignItems: "center",
  bg: "bgSurface",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "none",
  flexWrap: "nowrap",
  gap: "md",
  overflowX: "auto",
  overscrollBehaviorX: "contain",
  px: "xl",
  py: "sm",
  position: "sticky",
  top: 0,
  zIndex: 10,
  _sidebar: { display: "flex" },
});

export const toolbarGroup = css({
  alignItems: "center",
  display: "flex",
  flexShrink: 0,
  gap: "hair",
});

export const toolbarSpacer = css({ ml: "auto" });

export const pcImeSlot = css({
  alignItems: "center",
  display: "inline-flex",
  flexShrink: 0,
  justifyContent: "center",
  // oxlint-disable-next-line panda-ui/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  w: "72px",
});
