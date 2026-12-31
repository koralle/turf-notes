import { css } from "styled-system/css";

/**
 * 本文欄の外枠。既存の BodyField と同じ面・境界・余白の段を使い、
 * 内部のタイポグラフィは `.ProseMirror` 配下に閉じる。
 */
export const root = css({
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "xs",
  color: "textPrimary",
  display: "flex",
  flexDirection: "column",
  overflow: "clip",
  fontSize: { base: "1rem", md: "prose" },
  letterSpacing: "0.02em",
  lineHeight: "loose",
  minHeight: { base: "320px", md: "360px" },
  position: "relative",
  w: "100%",
  _focusWithin: { borderColor: "accentBorder" },
  // 外枠に data-disabled を付けるとアプリの :not(button) 向け opacity 0.45 が乗って
  // 文字まで薄くなるため、外枠の無効表現は data-readonly だけで行う。
  "&[data-invalid]:not([data-readonly])": {
    bg: "dangerSubtle",
    borderColor: "dangerBorder",
  },
  "&[data-invalid]:not([data-readonly]):focus-within": {
    borderColor: "dangerBorder",
  },
  "&[data-readonly]": { bg: "bgDisabled" },
  "&[data-readonly] [role='toolbar'][role='toolbar']": { bg: "bgDisabled" },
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
    px: { base: "xl", md: "3xl" },
    py: { base: "xl", md: "2xl" },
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
      left: { base: "xl", md: "3xl" },
      pointerEvents: "none",
      position: "absolute",
      right: { base: "xl", md: "3xl" },
      top: { base: "xl", md: "2xl" },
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
    borderRadius: "xs",
    fontFamily: "mono",
    fontSize: "0.92em",
    p: "1px 5px",
  },

  "& .ProseMirror pre": {
    bg: "bgSunken",
    borderRadius: "sm",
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
    ps: "sm",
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
    borderBottomColor: "borderSubtle",
    borderBottomStyle: "solid",
    borderBottomWidth: "1px",
    borderCollapse: "collapse",
    borderInlineEndColor: "borderSubtle",
    borderInlineEndStyle: "solid",
    borderInlineEndWidth: "1px",
    borderInlineStartColor: "borderSubtle",
    borderInlineStartStyle: "solid",
    borderInlineStartWidth: "1px",
    borderTopColor: "borderSubtle",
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
    borderInlineEndColor: "borderSubtle",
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

export const linkPillToolbar = css({
  alignItems: "center",
  display: "flex",
  gap: "hair",
});

export const linkPill = css({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  display: "flex",
  gap: "hair",
  p: "xs",
  zIndex: 30,
});

export const urlPopover = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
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
  borderRadius: "sm",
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

// field の _focus が同じ詳細度で後に効くため、フォーカス中でも赤枠を保つ。
export const urlInputInvalid = css({
  "&[class][class]": {
    bg: "dangerSubtle",
    borderColor: "dangerBorder",
    mb: "xs",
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
  flexWrap: "wrap",
});

/** 無効状態の理由を一行で示す。 */
export const readonlyNote = css({
  color: "textSecondary",
  fontSize: "meta",
  m: 0,
  px: { base: "xl", md: "3xl" },
  pt: "md",
});

/** 本文欄の外に出す検証エラー。 */
export const editorError = css({
  mb: "md",
  mt: "sm",
  px: { base: "xl", md: "3xl" },
});

/** IME 変換中に書式を変更できないことを示す。ツールバー右上に重ねる。 */
export const composingNotice = css({
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "sm",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  color: "textSecondary",
  fontSize: "meta",
  lineHeight: "normal",
  px: "sm",
  py: "xs",
  position: "absolute",
  right: "xl",
  // PC のツールバー（高さ 57px・右上に Undo/Redo）は _sidebar で出るので、その下に置く。
  // モバイルは下端のドックに隠れない本文上端の右側（ドックは下端のみ）。
  top: {
    base: "var(--spacing-xl)",
    _sidebar: "calc(3.5rem + var(--spacing-md))",
  },
  zIndex: 20,
});

/** URL 入力の検証エラー。 */
export const urlError = css({
  color: "dangerText",
  fontSize: "meta",
  mb: "xl",
  mt: 0,
});

/** SSR 時の静的な placeholder。 */
export const ssrFallback = css({
  color: "textTertiary",
  flex: 1,
  p: "xl",
  whiteSpace: "pre-wrap",
});
