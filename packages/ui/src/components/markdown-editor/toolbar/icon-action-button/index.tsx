import type { ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";

import { toolbarButton } from "../button/styles";
import { ToolbarTooltip } from "../tooltip";

const keepFocus = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

export interface IconActionButtonProps {
  readonly children: ReactNode;
  readonly className?: string | undefined;
  readonly isDisabled: boolean;
  readonly label: string;
  readonly onPress: () => void;
  readonly shortcut: string;
}

export const IconActionButton = ({
  children,
  className = toolbarButton,
  isDisabled,
  label,
  onPress,
  shortcut,
}: IconActionButtonProps) => (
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
