import { css } from "styled-system/css";

/**
 * 本文欄の外枠。既存の BodyField と同じ面・境界・余白の段を使い、
 * 内部のタイポグラフィは `.ProseMirror` 配下に閉じる。
 */
export const root = css({
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "12px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "card",
  color: "textPrimary",
  fontSize: { base: "1rem", md: "prose" },
  letterSpacing: "0.02em",
  lineHeight: "loose",
  minHeight: { base: "320px", md: "360px" },
  w: "100%",
  _focusWithin: { borderColor: "accentBorder" },
  "&:has(.ProseMirror:focus-visible)": {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },

  "& .ProseMirror": {
    boxSizing: "border-box",
    color: "textPrimary",
    cursor: "text",
    fontFamily: "inherit",
    fontSize: "inherit",
    letterSpacing: "0.02em",
    lineHeight: "inherit",
    minHeight: { base: "320px", md: "360px" },
    outline: "none",
    p: "xl",
    position: "relative",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },

  '& .ProseMirror[contenteditable="false"]': {
    color: "textSecondary",
    cursor: "not-allowed",
  },

  // ProseMirror の空段落には末尾改行用の br が入るため、Placeholder 拡張が付ける
  // is-editor-empty を CSS の pseudo 要素で描く。文言は ProseMirror 自身の属性から読む。
  "& .ProseMirror[data-placeholder]:has(> p.is-editor-empty:only-child)::before":
    {
      color: "textTertiary",
      content: "attr(data-placeholder)",
      left: "xl",
      pointerEvents: "none",
      position: "absolute",
      right: "xl",
      top: "xl",
      whiteSpace: "pre-wrap",
    },

  "& .ProseMirror > :first-child": { mt: 0 },

  // 見出しは全段をここで揃え、h1 > h2 > h3 の順序を保つ。h4〜h6 は本文と同じ大きさの太字。
  "& .ProseMirror :where(h1, h2, h3, h4, h5, h6)": {
    fontWeight: "bold",
    lineHeight: "snug",
    mb: "md",
    mt: "3xl",
  },

  "& .ProseMirror :where(h1)": {
    fontSize: "display",
    letterSpacing: "0.05em",
  },

  "& .ProseMirror :where(h2)": {
    fontSize: "subhead",
    letterSpacing: "0.05em",
  },

  "& .ProseMirror p": { margin: "0 0 1em" },

  "& .ProseMirror :where(ul, ol)": {
    listStyleType: "revert",
    mb: "xl",
    ps: "3xl",
  },

  "& .ProseMirror :where(li)": { my: "xs" },

  "& .ProseMirror li p": { margin: 0 },

  "& .ProseMirror a": {
    color: "accentText",
    textDecoration: "underline",
    textUnderlineOffset: "2px",
  },

  "& .ProseMirror code": {
    bg: "bgSunken",
    borderRadius: "4px",
    fontFamily: "mono",
    fontSize: "0.92em",
    p: "1px 5px",
  },

  "& .ProseMirror pre": {
    bg: "bgSunken",
    borderRadius: "8px",
    fontFamily: "mono",
    overflowX: "auto",
    p: "lg",
  },

  "& .ProseMirror pre code": {
    bg: "transparent",
    fontFamily: "inherit",
    p: 0,
  },

  // 閲覧側（apps/web/src/index.css の .markdown）と対の引用・表スタイル。片方を変えたらもう片方も合わせる。
  "& .ProseMirror blockquote": {
    borderInlineStartColor: "borderDefault",
    borderInlineStartStyle: "solid",
    borderInlineStartWidth: "3px",
    color: "textSecondary",
    ps: "lg",
  },

  "& .ProseMirror blockquote, & .ProseMirror pre": { mb: "xl" },

  "& .ProseMirror :where(blockquote) p": { margin: 0 },

  "& .ProseMirror hr": {
    borderBlockStartColor: "borderSubtle",
    borderBlockStartStyle: "solid",
    borderBlockStartWidth: "1px",
    border: "none",
    my: "3xl",
  },

  // 編集側の表は TableView が `.tableWrapper` で包む。横に長い表だけをここでスクロールさせる。
  "& .ProseMirror .tableWrapper": {
    maxW: "100%",
    mb: "xl",
    overflowX: "auto",
  },

  "& .ProseMirror table": {
    borderBottomColor: "borderDefault",
    borderBottomStyle: "solid",
    borderBottomWidth: "1px",
    borderCollapse: "collapse",
    borderInlineEndColor: "borderDefault",
    borderInlineEndStyle: "solid",
    borderInlineEndWidth: "1px",
    borderInlineStartColor: "borderDefault",
    borderInlineStartStyle: "solid",
    borderInlineStartWidth: "1px",
    borderTopColor: "borderDefault",
    borderTopStyle: "solid",
    borderTopWidth: "1px",
    mb: 0,
    tableLayout: "auto",
    w: "100%",
  },

  // 編集中は空の列でも境界が分かるよう、最終列以外に縦の区切り線を引く。
  "& .ProseMirror :where(th, td)": {
    borderBottomColor: "borderSubtle",
    borderBottomStyle: "solid",
    borderBottomWidth: "1px",
    minW: "64px",
    px: "lg",
    py: "md",
    textAlign: "start",
    verticalAlign: "top",
  },

  "& .ProseMirror :where(th, td):not(:last-child)": {
    borderInlineEndColor: "borderDefault",
    borderInlineEndStyle: "solid",
    borderInlineEndWidth: "1px",
  },

  "& .ProseMirror th": {
    bg: "bgSunken",
    borderBottomColor: "borderDefault",
    fontWeight: "bold",
  },

  "& .ProseMirror tr:last-child td": { borderBottom: "none" },

  // カーソルがあるセルは白地＋太めの緑枠、ドラッグ選択は薄い緑地＋細い緑枠で区別する。
  "& .ProseMirror .activeCell": {
    boxShadow: "inset 0 0 0 2px var(--colors-accent-border)",
  },

  "& .ProseMirror .selectedCell": {
    bg: "accentSubtle",
    boxShadow: "inset 0 0 0 1px var(--colors-accent-border)",
  },

  "& .ProseMirror td p, & .ProseMirror th p": { margin: 0 },
});

/** PC のツールバー。エディタカードの上端に接続し、スクロールに追従しない。 */
export const desktopToolbar = css({
  alignItems: "center",
  bg: "bgSurface",
  borderBottomColor: "borderDefault",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  borderTopLeftRadius: "12px",
  borderTopRightRadius: "12px",
  display: "none",
  gap: "hair",
  overflowX: "auto",
  overscrollBehavior: "contain",
  px: "md",
  py: "xs",
  position: "relative",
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

export const toolbarSeparator = css({
  bg: "borderSubtle",
  flexShrink: 0,
  h: "20px",
  mx: "sm",
  w: "1px",
});

const toolbarInteractive = css.raw({
  alignItems: "center",
  bg: "transparent",
  border: "none",
  borderRadius: "8px",
  color: "textSecondary",
  cursor: "pointer",
  display: "inline-flex",
  flexShrink: 0,
  fontFamily: "inherit",
  fontSize: "ui",
  justifyContent: "center",
  p: 0,
  transitionDuration: "faster",
  transitionProperty: "transform, background-color, color",
  transitionTimingFunction: "standard",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },
  _hover: { bg: "bgHover", color: "textPrimary" },
  _pointerCoarse: { h: "44px", w: "44px" },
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
  h: "36px",
  w: "36px",
});

export const toolbarButtonSelected = css({
  bg: "accentSubtle",
  color: "accentText",
  fontWeight: "bold",
  _hover: { bg: "accentSubtleHover", color: "accentText" },
});

export const blockTrigger = css(toolbarInteractive, {
  color: "textPrimary",
  fontWeight: "medium",
  gap: "xs",
  h: "36px",
  justifyContent: "space-between",
  px: "md",
  w: "96px",
});

export const blockChevron = css({
  color: "textTertiary",
  flexShrink: 0,
});

export const tableContextButton = css(toolbarInteractive, {
  gap: "xs",
  h: "36px",
  px: "md",
  whiteSpace: "nowrap",
});

export const toolbarMenuPopover = css({
  bg: "bgSurface",
  borderRadius: "12px",
  boxShadow: "lift",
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
  borderRadius: "8px",
  color: "textPrimary",
  cursor: "pointer",
  display: "flex",
  fontSize: "ui",
  fontWeight: "normal",
  gap: "sm",
  minH: "44px",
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
  "@media (pointer: fine)": { minH: "32px" },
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

export const toolbarTooltip = css({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "6px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textPrimary",
  display: "flex",
  fontSize: "meta",
  gap: "xs",
  px: "sm",
  py: "hair",
  whiteSpace: "nowrap",
  zIndex: 60,
});

export const toolbarTooltipShortcut = css({
  color: "textSecondary",
  fontSize: "meta",
  fontVariantNumeric: "tabular-nums",
  _empty: { display: "none" },
});

/** モバイルの書式バー。MobileHeader の直下に貼り付く。 */
export const mobileBarWrap = css({
  bg: "bgSurface",
  borderBottomColor: "borderDefault",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  borderTopLeftRadius: "11px",
  borderTopRightRadius: "11px",
  position: "sticky",
  top: "var(--mobile-header-h, 0px)",
  zIndex: 5,
  _sidebar: { display: "none" },
});

export const mobileBar = css({
  alignItems: "center",
  bg: "bgSurface",
  display: "flex",
  minW: 0,
  px: "xs",
  py: "xs",
});

export const mobileScrollGroup = css({
  alignItems: "center",
  display: "flex",
  flex: 1,
  gap: "1px",
  minW: 0,
  overflowX: "auto",
  overscrollBehavior: "contain",
});

export const mobileFixedGroup = css({
  alignItems: "center",
  bg: "bgSurface",
  borderLeftColor: "borderSubtle",
  borderLeftStyle: "solid",
  borderLeftWidth: "1px",
  display: "flex",
  flexShrink: 0,
  gap: "1px",
  ml: "auto",
  pl: "xs",
  position: "relative",
  zIndex: 2,
});

const mobileInteractive = css.raw({
  alignItems: "center",
  bg: "transparent",
  border: "none",
  borderRadius: "8px",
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
  transitionDuration: "faster",
  transitionProperty: "transform, background-color, color",
  transitionTimingFunction: "standard",
  w: "44px",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },
  _hover: { bg: "bgHover", color: "textPrimary" },
  _pointerCoarse: { h: "44px", w: "44px" },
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

export const mobileTextButton = css(mobileInteractive, {
  fontWeight: "bold",
  px: "md",
  w: "auto",
});

export const mobileTableBand = css({
  alignItems: "center",
  bg: "bgSurface",
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: "flex",
  gap: "xs",
  minH: "44px",
  overflowX: "auto",
  overscrollBehavior: "contain",
  px: "md",
});

export const mobileTableLabel = css({
  color: "textTertiary",
  flexShrink: 0,
  fontSize: "meta",
  fontWeight: "bold",
  px: "xs",
});

const mobileTableButtonRaw = css.raw({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "8px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textPrimary",
  cursor: "pointer",
  display: "inline-flex",
  flexShrink: 0,
  fontFamily: "inherit",
  fontSize: "ui",
  fontWeight: "medium",
  h: "44px",
  px: "lg",
  whiteSpace: "nowrap",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _hover: { bg: "bgHover" },
  "&[data-disabled]": {
    bg: "transparent",
    color: "textTertiary",
    cursor: "default",
  },
  "&[data-disabled]:hover": { bg: "transparent", color: "textTertiary" },
});

export const mobileTableButton = css(mobileTableButtonRaw);

export const mobileTableDangerButton = css(mobileTableButtonRaw, {
  borderColor: "dangerBorder",
  color: "dangerText",
  _hover: { bg: "dangerSubtle" },
});

export const linkPill = css({
  alignItems: "center",
  bg: "bgSurface",
  borderRadius: "12px",
  boxShadow: "lift",
  display: "flex",
  gap: "hair",
  p: "xs",
  zIndex: 30,
});

export const linkPillButton = css({
  alignItems: "center",
  bg: "transparent",
  border: "none",
  borderRadius: "8px",
  color: "textPrimary",
  cursor: "pointer",
  display: "inline-flex",
  fontFamily: "inherit",
  fontSize: "ui",
  fontWeight: "medium",
  h: "36px",
  justifyContent: "center",
  px: "lg",
  whiteSpace: "nowrap",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _hover: { bg: "bgHover" },
  _pointerCoarse: { h: "44px", px: "xl" },
});

export const urlPopover = css({
  bg: "bgSurface",
  borderRadius: "12px",
  boxShadow: "lift",
  maxW: "calc(100vw - 32px)",
  p: "xl",
  w: "324px",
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

export const urlDialog = css({
  display: "flex",
  flexDirection: "column",
  outline: "none",
});

export const urlLabel = css({
  color: "textSecondary",
  display: "block",
  fontSize: "meta",
  fontWeight: "bold",
  mb: "sm",
});

export const urlInput = css({
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "10px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textPrimary",
  fontFamily: "inherit",
  fontSize: "1rem",
  mb: "xl",
  minH: "44px",
  px: "lg",
  w: "100%",
  _focus: { borderColor: "accentBorder" },
  _focusVisible: {
    borderColor: "accentBorder",
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },
});

export const urlActions = css({
  alignItems: "center",
  display: "flex",
  gap: "md",
  justifyContent: "space-between",
});

export const urlActionsLeft = css({
  alignItems: "center",
  display: "flex",
  gap: "xs",
});

const urlButtonBase = css.raw({
  alignItems: "center",
  borderRadius: "8px",
  cursor: "pointer",
  display: "inline-flex",
  fontFamily: "inherit",
  fontSize: "ui",
  fontWeight: "medium",
  h: "32px",
  justifyContent: "center",
  px: "lg",
  whiteSpace: "nowrap",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _pointerCoarse: { h: "44px" },
});

export const urlButtonOutline = css(urlButtonBase, {
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textPrimary",
  _hover: { bg: "bgHover" },
});

export const urlButtonGhost = css(urlButtonBase, {
  bg: "transparent",
  border: "none",
  color: "textSecondary",
  _hover: { bg: "bgHover", color: "textPrimary" },
});

export const urlButtonPrimary = css(urlButtonBase, {
  bg: "accentSolid",
  border: "none",
  color: "accentOnSolid",
  fontWeight: "bold",
  _hover: { bg: "accentSolidHover" },
  "&:disabled": {
    bg: "bgDisabled",
    color: "textSecondary",
    cursor: "default",
  },
  "&:disabled:hover": { bg: "bgDisabled" },
});
