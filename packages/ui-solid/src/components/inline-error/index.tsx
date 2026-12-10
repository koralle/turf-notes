import type { JSX } from "@solidjs/web";
import { css } from "styled-system/css";

const base = css({ color: "danger", display: "block", fontSize: "11.5px" });

/** 操作の失敗を出す一行。`output` なので支援技術にも読まれる。余白は呼び出し側で足す。 */
export const InlineError = (props: {
  children: JSX.Element;
  class?: string;
  /** 項目ごとのエラーを入力欄から `aria-describedby` で指すときに使う。 */
  id?: string;
}) => (
  <output
    class={props.class === undefined ? base : `${base} ${props.class}`}
    id={props.id}
  >
    {props.children}
  </output>
);
