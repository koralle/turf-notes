import { css } from "styled-system/css";

/** ツールバーと表の右クリックメニューで共有するメニュー部品のスタイル。 */
export const menuPopover = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  minW: "menuMin",
  overflow: "auto",
  overscrollBehavior: "contain",
  p: "xs",
  zIndex: 40,
  "&[data-entering]": {
    animationDuration: "fast",
    animationFillMode: "backwards",
    animationName: "enter",
    animationTimingFunction: "enter",
  },
  "&[data-exiting]": {
    animationDuration: "fastest",
    animationFillMode: "backwards",
    animationName: "exit",
    animationTimingFunction: "exit",
  },
});

export const menuList = css({
  display: "flex",
  flexDirection: "column",
  outline: "none",
});

export const menuSeparator = css({
  bg: "borderSubtle",
  border: "none",
  h: "1px",
  my: "xs",
  w: "full",
});

export const menuItem = css({
  alignItems: "center",
  borderRadius: "sm",
  color: "textPrimary",
  cursor: "pointer",
  display: "flex",
  fontSize: "ui",
  fontWeight: "normal",
  gap: "sm",
  minH: { base: "touchTarget", md: "controlLg" },
  _pointerCoarse: { minH: "touchTarget" },
  opacity: 1,
  outline: "none",
  px: "lg",
  "& svg": { flexShrink: 0 },
  whiteSpace: "nowrap",
  "&[data-focused]": { bg: "accentSubtle" },
  _focusVisible: {
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "-hair",
  },
  "&[data-disabled]": { color: "textTertiary", cursor: "default" },
});

export const menuItemSelected = css({ fontWeight: "bold" });

export const menuItemDanger = css({
  color: "dangerText",
  "&[data-focused]": { bg: "dangerSubtle" },
});

export const menuCheckSlot = css({
  alignItems: "center",
  display: "inline-flex",
  flexShrink: 0,
  justifyContent: "center",
  // oxlint-disable-next-line panda-ui/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  w: "16px",
});
