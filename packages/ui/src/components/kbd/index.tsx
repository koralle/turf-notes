import type { ComponentProps } from "react";
import { cva, cx } from "styled-system/css";

const kbd = cva({
  base: {
    bg: "bgPage",
    borderColor: "borderSubtle",
    borderRadius: "4px",
    borderStyle: "solid",
    borderWidth: "1px",
    color: "textSecondary",
    fontFamily: "inherit",
    fontSize: "meta",
    px: "xs",
    py: "hair",
  },
  defaultVariants: { variant: "key" },
  variants: {
    variant: {
      key: {},
      shortcut: {
        borderRadius: "6px",
        color: "textTertiary",
        fontVariantNumeric: "tabular-nums",
        px: "sm",
        _empty: { display: "none" },
        _pointerCoarse: { display: "none" },
      },
    },
  },
});

export type KbdProps = ComponentProps<"kbd"> & {
  variant?: "key" | "shortcut";
};

/** キー操作やショートカットの表記。 */
export const Kbd = ({ className, variant, ...props }: KbdProps) => (
  <kbd className={cx(kbd({ variant }), className)} {...props} />
);
