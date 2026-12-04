import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { css } from "styled-system/css";

// アイコンの枠（1lh の正方形）の中に、待機中のアイコンと回転する LoaderCircle を並べる。
// どちらか一方だけを流れに残すので、pending が始まってもボタンの幅と高さは変わらない。
// `[data-pending]` は React Aria が保留中にボタンへ付ける属性。
const idleIcon = css({
  display: "block",
  height: "1lh",
  width: "1lh",
  "[data-pending] &": { display: "none" },
});

const spinner = css({
  display: "none",
  height: "1lh",
  width: "1lh",
  // 動きを減らす設定のときは回さない（止まった LoaderCircle でも待機中だと分かる）。
  "@media (prefers-reduced-motion: no-preference)": {
    animation: "spin 1s linear infinite",
  },
  "[data-pending] &": { display: "block" },
});

interface Props {
  /** pending でないときに出すアイコン。 */
  idle: ReactNode;
}

/**
 * ボタンのアイコン枠（`startIcon` / `endIcon`）に置く。保留中のあいだだけ、`idle` の
 * アイコンを回転する LoaderCircle に差し替える。
 *
 * 状態を持たず CSS だけで切り替えるので、pending の持ち主が Button でも呼び出し側でも
 * 同じように効く。回転は Panda の `keyframes.spin`（`panda.config.ts`）。
 */
export const LoadingSpinner = ({ idle }: Props) => (
  <>
    <span aria-hidden="true" className={idleIcon}>
      {idle}
    </span>
    <span aria-hidden="true" className={spinner}>
      <LoaderCircle />
    </span>
  </>
);
