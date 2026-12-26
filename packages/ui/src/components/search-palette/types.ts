import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import type { ReactNode } from "react";

/** 候補の表示状態。取得と debounce はアプリ側の器が決める。 */
export type SearchPaletteStatus =
  | "empty"
  | "error"
  | "idle"
  | "loading"
  | "ready";

export interface SearchPaletteCoreProps {
  /** 候補のメモ。取得と絞り込みは器が持つ。 */
  candidates: MemoSummary[];
  /** フッターの右側に置く操作（「すべての結果を見る」など）。 */
  footerAction?: ReactNode;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onQueryChange: (value: string) => void;
  /** エラー表示の「再試行」。 */
  onRetry: () => Promise<void> | void;
  onSelect: (id: MemoSummary["id"]) => void;
  query: string;
  /** 1件分の行。一覧の行をそのまま渡せる。 */
  renderCandidate: (memo: MemoSummary) => ReactNode;
  status: SearchPaletteStatus;
  /** idle・empty の文言の下に置く導線。取得と遷移はアプリ側が持つ。 */
  stateAction?: ReactNode;
}
