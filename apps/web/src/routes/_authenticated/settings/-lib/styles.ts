import { css } from "styled-system/css";

export const section = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "16px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "card",
  mt: { base: "xl", md: "xl" },
  p: { base: "xl", md: "3xl" },
});

export const sectionTitle = css({
  "& > svg": { color: "textSecondary", flexShrink: 0 },
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  fontSize: "prose",
  gap: "sm",
  m: "0",
  textStyle: "heading",
});

export const muted = css({ color: "textSecondary", fontSize: "meta" });

export const errorSpacing = css({ mt: "md" });

export const accountRow = css({
  alignItems: { base: "stretch", md: "center" },
  display: "flex",
  flexDirection: { base: "column", md: "row" },
  flexWrap: "wrap",
  gap: "lg",
  mt: "md",
});
