import { css } from "styled-system/css";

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
