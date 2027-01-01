import type { ReactNode } from "react";
import { css } from "styled-system/css";

const iconStyle = css({
  alignItems: "center",
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "pill",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "none",
  color: "textTertiary",
  display: "flex",
  h: "emptyIcon",
  justifyContent: "center",
  mx: "auto",
  mb: "xl",
  w: "emptyIcon",
});

/** 文言の下に置く導線。中央にそろえる。 */
const actionStyle = css({
  display: "flex",
  justifyContent: "center",
  mt: "xl",
});

/** 一覧が空のときの表示。ホーム・タグ・レースで共有する。 */
export const EmptyState = ({
  action,
  children,
  icon,
}: {
  /** 文言の下に置く導線（新規作成など）。 */
  action?: ReactNode;
  children: ReactNode;
  /** 文言の上に置くアイコン。意味は文言が持つので飾り扱いにする。 */
  icon?: ReactNode;
}) => (
  <div
    className={css({
      color: "textSecondary",
      fontSize: "ui",
      lineHeight: "loose",
      px: "xl",
      py: "5xl",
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
    {action === undefined ? null : <div className={actionStyle}>{action}</div>}
  </div>
);
