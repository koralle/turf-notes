import { css } from "styled-system/css";

export const toolbarMenuPopover = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  minW: "168px",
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

export const toolbarMenuList = css({
  display: "flex",
  flexDirection: "column",
  outline: "none",
});

export const toolbarMenuSeparator = css({
  bg: "borderSubtle",
  border: "none",
  h: "1px",
  my: "xs",
  w: "100%",
});

export const toolbarMenuItem = css({
  alignItems: "center",
  borderRadius: "sm",
  color: "textPrimary",
  cursor: "pointer",
  display: "flex",
  fontSize: "ui",
  fontWeight: "normal",
  gap: "sm",
  minH: { base: "44px", md: "36px" },
  _pointerCoarse: { minH: "44px" },
  opacity: 1,
  outline: "none",
  px: "lg",
  "& svg": { flexShrink: 0 },
  whiteSpace: "nowrap",
  "&[data-focused]": { bg: "accentSubtle" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  "&[data-disabled]": { color: "textTertiary", cursor: "default" },
});

export const toolbarMenuItemSelected = css({ fontWeight: "bold" });

export const toolbarMenuItemDanger = css({
  color: "dangerText",
  "&[data-focused]": { bg: "dangerSubtle" },
});

export const menuCheckSlot = css({
  alignItems: "center",
  display: "inline-flex",
  flexShrink: 0,
  justifyContent: "center",
  w: "16px",
});
