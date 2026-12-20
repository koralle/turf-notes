import { fallbackBox } from "./styles";

/** 読み込み中の表示。loader が温めていれば出ない（ADR-0006）。 */
export const Loading = () => (
  <output className={fallbackBox}>読み込み中…</output>
);
