import { css } from "styled-system/css";

/** PC のツールバー。紙面に直に置き、内側の余白ぶんだけ罫線を引く。 */
export const desktopToolbar = css({
  alignItems: "center",
  bg: "bgSurface",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "none",
  flexWrap: "nowrap",
  gap: "md",
  mx: "lg",
  overflowX: "auto",
  overscrollBehaviorX: "contain",
  px: "xs",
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
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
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

export const toolbarButton = css(toolbarInteractive, {
  h: "44px",
  w: "44px",
});

export const toolbarButtonSelected = css({
  bg: "accentSubtle",
  color: "accentText",
  fontWeight: "bold",
  _hover: { bg: "accentSubtleHover", color: "accentText" },
});

const blockTriggerRaw = css.raw({
  color: "textPrimary",
  fontWeight: "medium",
  gap: "xs",
  h: "44px",
  justifyContent: "space-between",
  px: "md",
  w: "96px",
});

export const blockTrigger = css(toolbarInteractive, blockTriggerRaw);

export const mobileBlockTrigger = css(toolbarInteractive, {
  gap: "hair",
  h: "44px",
  justifyContent: "center",
  p: 0,
  w: "44px",
});

export const blockChevron = css({
  color: "textTertiary",
  flexShrink: 0,
});

export const tableContextButton = css(toolbarInteractive, {
  gap: "xs",
  h: "44px",
  px: "md",
  whiteSpace: "nowrap",
});

export const toolbarTooltip = css({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "sm",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textPrimary",
  display: "flex",
  fontSize: "meta",
  gap: "xs",
  px: "sm",
  py: "xs",
  whiteSpace: "nowrap",
  zIndex: 60,
});

export const toolbarTooltipShortcut = css({
  color: "textSecondary",
  fontSize: "meta",
  fontVariantNumeric: "tabular-nums",
  _empty: { display: "none" },
});

/** モバイルの書式バー。1行のトラックと、右の IME バッジ枠を横に並べる。 */
export const mobileToolbarRow = css({
  alignItems: "center",
  display: "flex",
  gap: "xs",
  w: "100%",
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
  w: "72px",
});

export const pcImeSlot = css({
  alignItems: "center",
  display: "inline-flex",
  flexShrink: 0,
  justifyContent: "center",
  w: "72px",
});

export const imeBadge = css({
  alignItems: "center",
  bg: "accentSubtle",
  borderRadius: "sm",
  color: "accentText",
  display: "inline-flex",
  fontSize: "meta",
  gap: "xs",
  px: "sm",
  py: "hair",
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
  h: "44px",
  justifyContent: "center",
  p: 0,
  position: "relative",
  transitionDuration: "faster",
  transitionProperty: "transform, background-color, color",
  transitionTimingFunction: "standard",
  w: "44px",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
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
