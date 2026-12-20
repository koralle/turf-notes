import type { ReactNode } from "react";
import { css } from "styled-system/css";

const iconStyle = css({
  color: "fgFaint",
  display: "flex",
  justifyContent: "center",
  mb: "10px",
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
      color: "fgMuted",
      fontSize: "13px",
      py: "40px",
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
