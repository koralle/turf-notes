import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { css } from "styled-system/css";

const headerStyle = css({
  alignItems: "center",
  bg: "bgSurface",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: "1px",
  display: { base: "flex", md: "none" },
  _shortTouch: { "&&": { display: "flex" } },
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

const titleStyle = css({ fontSize: "1rem", textStyle: "heading" });

const actionSlot = css({
  alignItems: "center",
  display: "flex",
  ml: "auto",
  pr: "sm",
});

const noteStyle = css({
  color: "textTertiary",
  fontSize: "0.71875rem",
  ml: "auto",
  pr: "lg",
});

/**
 * スマートフォン用のサブ画面ヘッダー。タブバーを隠す画面で使う。
 * PC では表示しない（`md` で `display: none`）。
 */
export const MobileHeader = ({
  title,
  onBack,
  action,
  note,
}: {
  title: string;
  onBack: () => void;
  action?: ReactNode | undefined;
  note?: string | undefined;
}) => {
  let trailing: ReactNode = null;

  if (action !== undefined) {
    trailing = <div className={actionSlot}>{action}</div>;
  } else if (note !== undefined) {
    trailing = <span className={noteStyle}>{note}</span>;
  }

  return (
    <div className={headerStyle}>
      <button
        aria-label="戻る"
        className={backStyle}
        onClick={onBack}
        type="button"
      >
        <ChevronLeft aria-hidden="true" size={21} />
      </button>
      <span className={titleStyle}>{title}</span>
      {trailing}
    </div>
  );
};
