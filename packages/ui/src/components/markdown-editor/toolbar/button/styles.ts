import { css } from "styled-system/css";

const toolbarInteractive = css.raw({
  alignItems: "center",
  bg: "transparent",
  border: "none",
  borderRadius: "sm",
  color: "textSecondary",
  cursor: "pointer",
  display: "inline-flex",
  flexShrink: 0,
  fontFamily: "inherit",
  fontSize: "ui",
  justifyContent: "center",
  p: 0,
  position: "relative",
  transitionDuration: "faster",
  transitionProperty: "transform, background-color, color",
  transitionTimingFunction: "standard",
  _focusVisible: {
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "hair",
  },
  _hover: { bg: "bgHover", color: "textPrimary" },
  "&[data-pressed]": { transform: "scale(0.97)" },
  "&[data-selected], &[aria-pressed='true']": {
    bg: "accentSubtle",
    color: "accentText",
    fontWeight: "bold",
    _hover: { bg: "accentSubtleHover", color: "accentText" },
  },
  "&[data-disabled][data-disabled]": {
    bg: "transparent",
    color: "textTertiary",
    cursor: "default",
  },
  "&[data-disabled][data-disabled]:hover": {
    bg: "transparent",
    color: "textTertiary",
  },
});

export { toolbarInteractive };

export const toolbarButton = css(toolbarInteractive, {
  h: "touchTarget",
  w: "touchTarget",
});

export const toolbarButtonSelected = css({
  bg: "accentSubtle",
  color: "accentText",
  fontWeight: "bold",
  _hover: { bg: "accentSubtleHover", color: "accentText" },
});
