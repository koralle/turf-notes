import type { ReactNode } from "react";
import { Tooltip, TooltipTrigger } from "react-aria-components";

import { toolbarTooltip, toolbarTooltipShortcut } from "./styles";

export const ToolbarTooltip = ({
  children,
  label,
  shortcut,
}: {
  children: ReactNode;
  label: string;
  shortcut: string;
}) => (
  <TooltipTrigger delay={300}>
    {children}
    <Tooltip className={toolbarTooltip} offset={6} placement="top">
      {label}
      <span className={toolbarTooltipShortcut}>{shortcut}</span>
    </Tooltip>
  </TooltipTrigger>
);
