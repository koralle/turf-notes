import { Link } from "@tanstack/react-router";
import { Brand } from "@turf-notes/ui";
import { css } from "styled-system/css";

const brandLink = css({
  borderRadius: "sm",
  display: "flex",
  minWidth: 0,
  textDecoration: "none",
  transitionDuration: "fast",
  transitionProperty: "transform",
  transitionTimingFunction: "standard",
  _active: { transform: "scale(0.97)" },
  _focusVisible: {
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "hair",
  },
  _pointerCoarse: { minH: "touchTarget" },
});

/**
 * ブランドマークとアプリ名のホームへのリンク。`BrandMark` は飾りのまま、
 * リンクはアプリ側が持つ（先読みとナビゲーションのブロッカーに乗せる）。
 */
export const BrandLink = ({
  gap = "sm",
  onNavigate,
  size,
}: {
  gap?: "md" | "sm";
  onNavigate?: (() => void) | undefined;
  size: number;
}) => (
  <Link className={brandLink} onClick={onNavigate} to="/">
    <Brand gap={gap} size={size} />
  </Link>
);
