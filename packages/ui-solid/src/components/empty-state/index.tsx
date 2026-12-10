import type { JSX } from "@solidjs/web";
import { css } from "styled-system/css";

/** 一覧が空のときの表示。ホーム・タグ・レースで共有する。 */
export const EmptyState = (props: { children: JSX.Element }) => (
  <div
    class={css({
      color: "muted",
      fontSize: "13px",
      py: "40px",
      textAlign: "center",
      textStyle: "body",
    })}
  >
    {props.children}
  </div>
);
