import { ChevronLeft } from "lucide-react";
import { startTransition } from "react";
import type { ReactNode, TransitionFunction } from "react";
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

const backStyle = css({
  alignItems: "center",
  color: "textSecondary",
  display: "flex",
  h: "44px",
  justifyContent: "center",
  w: "44px",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
});

const brandStyle = css({
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  flex: "0 0 auto",
  gap: "sm",
});

const productName = css({
  fontSize: "ui",
  fontWeight: "bold",
  whiteSpace: "nowrap",
});

const trailingSlot = css({
  alignItems: "center",
  display: "flex",
  gap: "xs",
  ml: "auto",
  pr: "sm",
});

const actionSlot = css({
  alignItems: "center",
  display: "flex",
});

const noteStyle = css({
  color: "textTertiary",
  fontSize: "meta",
  pr: "lg",
});

/**
 * スマートフォン用のサブ画面ヘッダー。上部バーを置くトップレベル画面の外で使う。
 * デスクトップでは表示しない（`_sidebar` で `display: none`）。
 */
export const MobileHeader = ({
  onBack,
  action,
  note,
  search,
}: {
  onBack: TransitionFunction;
  action?: ReactNode | undefined;
  note?: string | undefined;
  search?: ReactNode | undefined;
}) => {
  let trailingContent: ReactNode = null;

  if (action !== undefined) {
    trailingContent = <div className={actionSlot}>{action}</div>;
  } else if (note !== undefined) {
    trailingContent = <span className={noteStyle}>{note}</span>;
  }

  return (
    <header className={headerStyle}>
      <button
        aria-label="戻る"
        className={backStyle}
        onClick={() => {
          startTransition(onBack);
        }}
        type="button"
      >
        <ChevronLeft aria-hidden="true" size={21} />
      </button>
      <div className={brandStyle}>
        <BrandMark size={24} />
        <span className={productName}>Turf Notes</span>
      </div>
      {search === undefined && trailingContent === null ? null : (
        <div className={trailingSlot}>
          {search}
          {trailingContent}
        </div>
      )}
    </header>
  );
};
