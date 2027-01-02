import { css } from "styled-system/css";

import { toolbarInteractive } from "../button/styles";

export const tableContextButton = css(toolbarInteractive, {
  gap: "xs",
  h: "touchTarget",
  px: "md",
  whiteSpace: "nowrap",
});
