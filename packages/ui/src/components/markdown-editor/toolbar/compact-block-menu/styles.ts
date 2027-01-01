import { css } from "styled-system/css";

import { toolbarInteractive } from "../button/styles";

export const mobileBlockTrigger = css(toolbarInteractive, {
  gap: "hair",
  h: "touchTarget",
  justifyContent: "center",
  p: 0,
  w: "touchTarget",
});
