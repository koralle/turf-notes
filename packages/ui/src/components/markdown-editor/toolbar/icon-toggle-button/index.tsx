import type { ReactNode } from "react";
import { ToggleButton } from "react-aria-components";

import { toolbarButton } from "../button/styles";
import { ToolbarTooltip } from "../tooltip";

const keepFocus = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

export const IconToggleButton = ({
  children,
  className = toolbarButton,
  isDisabled,
  isSelected,
  label,
  onPress,
  shortcut,
}: {
  children: ReactNode;
  className?: string;
  isDisabled: boolean;
  isSelected: boolean;
  label: string;
  onPress: () => void;
  shortcut: string;
}) => (
  <ToolbarTooltip label={label} shortcut={shortcut}>
    <ToggleButton
      aria-label={label}
      className={className}
      isDisabled={isDisabled}
      isSelected={isSelected}
      onMouseDown={keepFocus}
      onPress={onPress}
    >
      {children}
    </ToggleButton>
  </ToolbarTooltip>
);
