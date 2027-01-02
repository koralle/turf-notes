import { css } from "styled-system/css";

/** モバイルの書式バー。1行のトラックと、右の IME バッジ枠を横に並べる。 */
export const mobileToolbarRow = css({
  alignItems: "center",
  display: "flex",
  gap: "xs",
  w: "full",
  _sidebar: { display: "none" },
});

export const mobileToolbarTrack = css({
  alignItems: "center",
  bg: "bgSurface",
  display: "flex",
  flex: 1,
  flexWrap: "nowrap",
  gap: "hair",
  minWidth: 0,
  overflowX: "auto",
  overscrollBehaviorX: "contain",
  scrollbarWidth: "none",
  "&::-webkit-scrollbar": { display: "none" },
});

export const mobileImeSlot = css({
  alignItems: "center",
  display: "flex",
  flexShrink: 0,
  justifyContent: "center",
  // oxlint-disable-next-line panda-ui/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  w: "72px",
});

const mobileInteractive = css.raw({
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
  fontWeight: "medium",
  h: "touchTarget",
  justifyContent: "center",
  p: 0,
  position: "relative",
  transitionDuration: "faster",
  transitionProperty: "transform, background-color, color",
  transitionTimingFunction: "standard",
  w: "touchTarget",
  _focusVisible: {
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "-hair",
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

export const mobileButton = css(mobileInteractive);
