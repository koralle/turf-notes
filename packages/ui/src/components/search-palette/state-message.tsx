import type { ReactNode } from "react";
import { cx } from "styled-system/css";

import {
  stateActions,
  stateBox,
  stateDescription,
  stateIcon,
  stateText,
  stateTitle,
} from "./styles";

/** 候補が無い・取得中・失敗のときに結果領域へ出す文言。 */
export const StateMessage = ({
  action,
  children,
  glyph,
  iconClassName,
  role,
  textId,
  title,
}: {
  action?: ReactNode;
  children: ReactNode;
  glyph: ReactNode;
  iconClassName?: string;
  role?: "alert" | "status";
  textId?: string;
  title?: ReactNode;
}) => (
  <div className={stateBox} role={role}>
    <span aria-hidden="true" className={cx(stateIcon, iconClassName)}>
      {glyph}
    </span>
    <div className={stateText}>
      {title === undefined ? null : <p className={stateTitle}>{title}</p>}
      <p className={stateDescription} id={textId}>
        {children}
      </p>
    </div>
    {action === undefined ? null : <div className={stateActions}>{action}</div>}
  </div>
);
