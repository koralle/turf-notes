import type { ReactNode } from "react";
import { Tooltip, TooltipTrigger } from "react-aria-components";

import { toolbarTooltip, toolbarTooltipShortcut } from "./styles";

export interface ToolbarTooltipProps {
  readonly children: ReactNode;
  readonly label: string;
  readonly shortcut: string;
}

export const ToolbarTooltip = ({
  children,
  label,
  shortcut,
}: ToolbarTooltipProps) => (
  <TooltipTrigger delay={300}>
    {children}
    <Tooltip className={toolbarTooltip} offset={6} placement="top">
      {label}
      <span className={toolbarTooltipShortcut}>{shortcut}</span>
    </Tooltip>
  </TooltipTrigger>
);
