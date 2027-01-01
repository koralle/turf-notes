import { css } from "styled-system/css";

/** PC のツールバー。紙面に直に置き、内側の余白ぶんだけ罫線を引く。 */
export const desktopToolbar = css({
  alignItems: "center",
  bg: "transparent",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "none",
  flexWrap: "wrap",
  gap: "md",
  mx: "lg",
  px: "xs",
  py: "sm",
  position: "relative",
  rowGap: "xs",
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

/**
 * モバイルの書式ドック。紙面の下端に浮かび、スクロールに追従する。
 * 画面に下端固定の保存バーがあるときは、埋め込む側が祖先に
 * `--markdown-editor-dock-bottom`（そのバーの高さ）を渡して下端をずらす。
 */
export const mobileDock = css({
  bottom: "var(--markdown-editor-dock-bottom, 0px)",
  order: 2,
  pb: "md",
  px: "md",
  position: "sticky",
  zIndex: 5,
  _sidebar: { display: "none" },
});

export const mobileDockPanel = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  display: "flex",
  flexDirection: "column",
  overflow: "clip",
});

// 狭い端末では 44px 対象を潰さず、行を横スクロールして端の操作に届かせる。
export const mobileRow = css({
  alignItems: "center",
  display: "flex",
  gap: "hair",
  minW: 0,
  overflowX: "auto",
  overflowY: "hidden",
  overscrollBehaviorX: "contain",
  px: "xs",
  py: "xs",
  scrollbarWidth: "none",
  "&::-webkit-scrollbar": { display: "none" },
});

export const mobileRowDivider = css({
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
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
