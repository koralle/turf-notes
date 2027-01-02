import { css } from "styled-system/css";

export const urlPopover = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "sm",
  maxW: "calc(100vw - 32px)",
  p: "xl",
  // oxlint-disable-next-line panda-ui/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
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
  fontSize: "inputFloor",
  mb: "xl",
  minH: "touchTarget",
  px: "lg",
  w: "full",
  _focus: { borderColor: "accentBorder" },
  _focusVisible: {
    borderColor: "accentBorder",
    outline: "focusRing",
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

/** URL 入力の検証エラー。 */
export const urlError = css({
  color: "dangerText",
  fontSize: "meta",
  mb: "xl",
  mt: 0,
});
