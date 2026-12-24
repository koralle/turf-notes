import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

/** 読み上げにだけ渡す件数ラベル用。毎レンダー呼ばずに1つ作る。 */
const srOnly = visuallyHidden();

// 件数はピル型バッジにする。現在地の行ではベタ塗りのアクセントへ切り替えて、行の面と区別する。
const countStyle = css({
  bg: "bgSunken",
  borderRadius: "999px",
  color: "textTertiary",
  flexShrink: 0,
  fontSize: "meta",
  fontVariantNumeric: "tabular-nums",
  fontWeight: "normal",
  lineHeight: 1.25,
  ms: "auto",
  px: "sm",
  py: "hair",
  transitionDuration: "fast",
  transitionProperty: "background-color, color",
  transitionTimingFunction: "standard",
  "a[aria-current=page] &": { bg: "accentSolid", color: "accentOnSolid" },
});

/**
 * 行の右端に置く件数。数字は読み上げから隠し、`srLabel`（「16件」「メモ3件」など）
 * だけを読ませる。
 */
export const CountBadge = ({
  count,
  srLabel,
}: {
  count: number;
  /** 読み上げに渡す件数の文言。 */
  srLabel: string;
}) => (
  <span className={countStyle}>
    <span aria-hidden="true">{count}</span>
    <span className={srOnly}>{srLabel}</span>
  </span>
);
