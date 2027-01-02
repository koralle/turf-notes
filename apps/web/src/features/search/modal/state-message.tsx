import type { ReactNode } from "react";
import { css, cx } from "styled-system/css";

// 非 ready の表示は結果領域の中央へ置く。auto マージンは余白が足りるときだけ
// 中央に寄せ、はみ出すときは上端から始めるので、長い文言や拡大時も切れない。
const stateBox = css({
  alignItems: "center",
  alignSelf: "center",
  display: "flex",
  flexDirection: "column",
  flexShrink: 0,
  gap: "xl",
  m: "auto",
  maxW: "full",
  px: "xl",
  py: "2xl",
  textAlign: "center",
});

const stateIcon = css({
  alignItems: "center",
  bg: "bgPage",
  borderColor: "borderSubtle",
  borderRadius: "pill",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "none",
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
  h: "emptyIcon",
  justifyContent: "center",
  w: "emptyIcon",
});

const stateText = css({
  display: "flex",
  flexDirection: "column",
  gap: "md",
  // oxlint-disable-next-line panda-web/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  maxW: "36em",
  textAlign: "center",
});

const stateTitle = css({
  color: "textPrimary",
  fontSize: "prose",
  fontWeight: "bold",
  lineHeight: "snug",
  m: 0,
  overflowWrap: "anywhere",
});

const stateDescription = css({
  color: "textSecondary",
  fontSize: "ui",
  lineHeight: "loose",
  m: 0,
  overflowWrap: "anywhere",
  textStyle: "body",
});

const stateActions = css({
  alignItems: "center",
  display: "flex",
  flexWrap: "wrap",
  gap: "lg",
  justifyContent: "center",
});

export const StateMessage = ({
  action,
  children,
  glyph,
  iconClassName,
  textId,
  title,
}: {
  action: ReactNode;
  children: ReactNode;
  glyph: ReactNode;
  iconClassName?: string;
  textId?: string;
  title?: ReactNode;
}) => (
  <div className={stateBox}>
    <span aria-hidden="true" className={cx(stateIcon, iconClassName)}>
      {glyph}
    </span>
    <div className={stateText}>
      {title === undefined ? null : <p className={stateTitle}>{title}</p>}
      <p className={stateDescription} id={textId}>
        {children}
      </p>
    </div>
    <div className={stateActions}>{action}</div>
  </div>
);
