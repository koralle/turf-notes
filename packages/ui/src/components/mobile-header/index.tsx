import type { ReactNode } from "react";
import { css } from "styled-system/css";

import { Brand } from "../brand";
import { useMobileHeaderHeight } from "./use-mobile-header-height";

const headerStyle = css({
  alignItems: "center",
  bg: "bgSurface",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  boxShadow: "xs",
  display: "flex",
  _sidebar: { display: "none" },
  flex: "0 0 auto",
  gap: "xs",
  // oxlint-disable-next-line panda-ui/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  minH: "54px",
  px: "sm",
  py: "sm",
  position: "sticky",
  top: 0,
  zIndex: 10,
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
 * ブランドは `brand` で差し替えられる（アプリはホームへのリンクを渡す）。
 * デスクトップでは表示しない（`_sidebar` で `display: none`）。
 */
export const MobileHeader = ({
  brand,
  leading,
  trailing,
}: {
  brand?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
}) => {
  const headerRef = useMobileHeaderHeight();

  return (
    <header className={headerStyle} ref={headerRef}>
      {leading}
      {brand ?? <Brand size={24} />}
      {trailing === undefined ? null : (
        <div className={trailingSlot}>{trailing}</div>
      )}
    </header>
  );
};
