import type { ReactNode } from "react";
import { ToggleButton } from "react-aria-components";

import { toolbarButton } from "../button/styles";
import { ToolbarTooltip } from "../tooltip";

const keepFocus = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

export interface IconToggleButtonProps {
  readonly children: ReactNode;
  readonly className?: string | undefined;
  readonly isDisabled: boolean;
  readonly isSelected: boolean;
  readonly label: string;
  readonly onPress: () => void;
  readonly shortcut: string;
}

export const IconToggleButton = ({
  children,
  className = toolbarButton,
  isDisabled,
  isSelected,
  label,
  onPress,
  shortcut,
}: IconToggleButtonProps) => (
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
