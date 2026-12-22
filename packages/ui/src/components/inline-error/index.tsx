import type { ReactNode } from "react";
import { css } from "styled-system/css";

const base = css({
  color: "dangerText",
  display: "block",
  fontSize: "0.71875rem",
});

/**
 * 操作の失敗を出す一行。余白は呼び出し側で足す。
 *
 * `id` を渡すのは「入力欄から `aria-describedby` で指す」という意味なので、そのときは
 * 素の `<p>` にする。`<output>`（= `role="status"`）にすると、欄にフォーカスが移った時点の
 * 読み上げと live region の読み上げで同じ文言を 2 回聞くことになる。
 */
export const InlineError = ({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  /** 項目ごとのエラーを入力欄から `aria-describedby` で指すときに使う。 */
  id?: string;
}) => {
  const name = className === undefined ? base : `${base} ${className}`;

  return id === undefined ? (
    <output className={name}>{children}</output>
  ) : (
    <p className={name} id={id}>
      {children}
    </p>
  );
};
