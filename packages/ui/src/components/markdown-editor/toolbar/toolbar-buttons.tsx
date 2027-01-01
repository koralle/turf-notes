import { Link } from "lucide-react";
import type { ReactNode } from "react";
import { useRef } from "react";
import {
  Button as AriaButton,
  ToggleButton,
  Tooltip,
  TooltipTrigger,
} from "react-aria-components";
import { cx } from "styled-system/css";

import {
  toolbarButton,
  toolbarButtonSelected,
  toolbarTooltip,
  toolbarTooltipShortcut,
} from "./styles";
import { mod } from "./toolbar-items";

const keepFocus = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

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

export const LinkButton = ({
  className,
  isActive,
  isDisabled,
  onOpenLink,
}: {
  className: string;
  isActive: boolean;
  isDisabled: boolean;
  onOpenLink: (trigger: Element | null) => void;
}) => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <ToolbarTooltip label="リンク" shortcut={`${mod}K`}>
      <AriaButton
        aria-label="リンク"
        aria-pressed={isActive}
        className={cx(className, isActive ? toolbarButtonSelected : undefined)}
        isDisabled={isDisabled}
        onMouseDown={keepFocus}
        onPress={() => {
          onOpenLink(ref.current);
        }}
        ref={ref}
        type="button"
      >
        <Link aria-hidden="true" size={18} />
      </AriaButton>
    </ToolbarTooltip>
  );
};
