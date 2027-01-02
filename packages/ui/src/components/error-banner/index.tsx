import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { css } from "styled-system/css";

const banner = css({
  alignItems: "flex-start",
  bg: "dangerSubtle",
  borderColor: "dangerBorder",
  borderRadius: "sm",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "dangerText",
  display: "flex",
  fontSize: "meta",
  gap: "md",
  lineHeight: 1.7,
  py: "md",
  px: "lg",
});

/** 1 行ぶんの箱の高さを取って、字が大きくても小さくても 1 行目に揃う。 */
const icon = css({
  alignItems: "center",
  display: "flex",
  flexShrink: "0",
  // oxlint-disable-next-line panda-ui/prefer-token -- 行高に追従する固有寸法
  h: "1lh",
});

/**
 * 操作の失敗を枠付きで出す。欄ごとの検証エラー（`InlineError`）とは別物で、
 * 送信・削除・読み込み直しのような「その操作が通らなかった」ことを示す。
 * 余白は呼び出し側で足す。
 */
export const ErrorBanner = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={className === undefined ? banner : `${banner} ${className}`}
    role="alert"
  >
    <span aria-hidden="true" className={icon}>
      <CircleAlert size={14} />
    </span>
    {children}
  </div>
);
