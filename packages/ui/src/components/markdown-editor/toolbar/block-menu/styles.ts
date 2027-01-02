import { css } from "styled-system/css";

import { toolbarInteractive } from "../button/styles";

const blockTriggerRaw = css.raw({
  color: "textPrimary",
  fontWeight: "medium",
  gap: "xs",
  h: "touchTarget",
  justifyContent: "space-between",
  px: "md",
  // oxlint-disable-next-line panda-ui/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  w: "96px",
});

// oxlint-disable-next-line panda-ui/prefer-token -- blockTriggerRaw の w: "96px" が合成時に伝播するため
export const blockTrigger = css(toolbarInteractive, blockTriggerRaw);

export const blockChevron = css({
  color: "textTertiary",
  flexShrink: 0,
});
