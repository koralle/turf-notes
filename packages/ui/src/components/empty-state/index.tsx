import type { ReactNode } from "react";
import { css } from "styled-system/css";

const iconStyle = css({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "999px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 1px 3px rgb(28 27 23 / 0.06)",
  color: "textTertiary",
  display: "flex",
  h: "56px",
  justifyContent: "center",
  mx: "auto",
  mb: "xl",
  w: "56px",
});

/** 一覧が空のときの表示。ホーム・タグ・レースで共有する。 */
export const EmptyState = ({
  children,
  icon,
}: {
  children: ReactNode;
  /** 文言の上に置くアイコン。意味は文言が持つので飾り扱いにする。 */
  icon?: ReactNode;
}) => (
  <div
    className={css({
      color: "textSecondary",
      fontSize: "0.875rem",
      lineHeight: "loose",
      px: "xl",
      py: "48px",
      textAlign: "center",
      textStyle: "body",
    })}
  >
    {icon === undefined ? null : (
      <span aria-hidden="true" className={iconStyle}>
        {icon}
      </span>
    )}
    {children}
  </div>
);
