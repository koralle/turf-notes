import { css, cva } from "styled-system/css";

import { BrandMark } from "../brand-mark";

const brand = cva({
  base: {
    alignItems: "center",
    color: "textPrimary",
    display: "flex",
    minWidth: 0,
  },
  defaultVariants: { gap: "sm" },
  variants: {
    gap: {
      md: { gap: "md" },
      sm: { gap: "sm" },
    },
  },
});

const productName = css({
  fontSize: "ui",
  fontWeight: "bold",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

/** ブランドマークとアプリ名。リンクにするかは包む側が決める。 */
export const Brand = ({
  gap = "sm",
  size,
}: {
  gap?: "md" | "sm";
  size: number;
}) => (
  <div className={brand({ gap })}>
    <BrandMark size={size} />
    <span className={productName}>Turf Notes</span>
  </div>
);
