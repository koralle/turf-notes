import { css } from "styled-system/css";

import { toolbarInteractive } from "../button/styles";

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
