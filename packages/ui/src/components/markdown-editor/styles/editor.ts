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
