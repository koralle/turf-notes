import { visuallyHidden } from "styled-system/patterns";

import { skeletonRow, skeletonWrap } from "../styles";

/**
 * 読み込み中の表示。loader が温めていれば出ない（ADR-0006）。
 * 文字だけの中央寄せだと、実データに置き換わった瞬間に全体が跳ねるため、
 * 一覧の行と同じ高さの箱を見せる。
 */
export const Loading = () => (
  <output>
    <span className={visuallyHidden()}>読み込み中…</span>
    <span aria-hidden="true" className={skeletonWrap}>
      <span className={skeletonRow} />
      <span className={skeletonRow} />
      <span className={skeletonRow} />
    </span>
  </output>
);
