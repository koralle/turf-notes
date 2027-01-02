import type { ReadonlyDeep } from "type-fest";

export type LinkRange = ReadonlyDeep<{
  from: number;
  to: number;
}>;

export type LinkInfo = ReadonlyDeep<{
  from: number;
  to: number;
  href: string;
}>;

export type LinkPillState = Readonly<{
  anchor: HTMLAnchorElement;
  from: number;
  href: string;
  to: number;
}>;

export type LinkEditorState = ReadonlyDeep<{
  existing: boolean;
  href: string;
  /** マーク操作の対象範囲。 */
  range: LinkRange;
  /** Popover を開いた時点の文書。外部 value 差し替えを検出する。 */
  savedDoc: unknown;
  /** Popover を開く前の元の selection。キャンセル・適用・解除後に戻す。 */
  selection: LinkRange;
}>;
