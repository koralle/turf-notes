import type { ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";

import { toolbarButton } from "../button/styles";
import { ToolbarTooltip } from "../tooltip";

const keepFocus = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

export const IconActionButton = ({
  children,
  className = toolbarButton,
  isDisabled,
  label,
  onPress,
  shortcut,
}: {
  children: ReactNode;
  className?: string;
  isDisabled: boolean;
  label: string;
  onPress: () => void;
  shortcut: string;
}) => (
  <ToolbarTooltip label={label} shortcut={shortcut}>
    <AriaButton
      aria-label={label}
      className={className}
      isDisabled={isDisabled}
      onMouseDown={keepFocus}
      onPress={onPress}
      type="button"
    >
      {children}
    </AriaButton>
  </ToolbarTooltip>
);
