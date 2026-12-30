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

  "& .ProseMirror :where(h1, h2, h3, h4, h5, h6)": {
    fontWeight: "bold",
    lineHeight: "snug",
    mb: "md",
    mt: "3xl",
  },

  "& .ProseMirror :where(h1)": { fontSize: "subhead" },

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

  "& .ProseMirror blockquote": {
    borderInlineStartColor: "borderSubtle",
    borderInlineStartStyle: "solid",
    borderInlineStartWidth: "3px",
    color: "textTertiary",
    ps: "lg",
  },

  "& .ProseMirror blockquote, & .ProseMirror pre": { mb: "xl" },

  "& .ProseMirror hr": {
    borderBlockStartColor: "borderSubtle",
    borderBlockStartStyle: "solid",
    borderBlockStartWidth: "1px",
    border: "none",
    my: "3xl",
  },

  "& .ProseMirror table": {
    borderCollapse: "collapse",
    mb: "xl",
    tableLayout: "fixed",
    w: "100%",
  },

  "& .ProseMirror th, & .ProseMirror td": {
    borderColor: "borderSubtle",
    borderStyle: "solid",
    borderWidth: "1px",
    minW: "1em",
    p: "md",
    textAlign: "start",
    verticalAlign: "top",
  },

  "& .ProseMirror th": {
    bg: "bgSunken",
    fontWeight: "bold",
  },

  "& .ProseMirror td p, & .ProseMirror th p": { margin: 0 },
});
