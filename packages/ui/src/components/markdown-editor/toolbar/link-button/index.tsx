import { Link } from "lucide-react";
import { useRef } from "react";
import { Button as AriaButton } from "react-aria-components";
import { cx } from "styled-system/css";

import { toolbarButtonSelected } from "../button/styles";
import { mod } from "../toolbar-items";
import { ToolbarTooltip } from "../tooltip";

const keepFocus = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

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
