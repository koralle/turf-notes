import type { ReactNode } from "react";
import { css } from "styled-system/css";

import { BrandMark } from "../brand-mark";

const headerStyle = css({
  alignItems: "center",
  bg: "bgSurface",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: "flex",
  _sidebar: { display: "none" },
  flex: "0 0 auto",
  gap: "xs",
  minH: "54px",
  px: "sm",
  py: "sm",
  position: "sticky",
  top: 0,
  zIndex: 10,
});

const brandStyle = css({
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  flex: "0 1 auto",
  gap: "sm",
  minWidth: 0,
});

const productName = css({
  fontSize: "ui",
  fontWeight: "bold",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const trailingSlot = css({
  alignItems: "center",
  display: "flex",
  flexShrink: 0,
  gap: "xs",
  ml: "auto",
});

/**
 * モバイル共通の上部バー。トップレベル画面（MobileNav）とサブ画面の両方で使う。
 * BrandMark の左に置くアイコンボタンと、右側の操作は画面が渡す。
 * デスクトップでは表示しない（`_sidebar` で `display: none`）。
 */
export const MobileHeader = ({
  leading,
  trailing,
}: {
  leading?: ReactNode;
  trailing?: ReactNode;
}) => (
  <header className={headerStyle}>
    {leading}
    <div className={brandStyle}>
      <BrandMark size={24} />
      <span className={productName}>Turf Notes</span>
    </div>
    {trailing === undefined ? null : (
      <div className={trailingSlot}>{trailing}</div>
    )}
  </header>
);
