export interface LinkRange {
  from: number;
  to: number;
}

export interface LinkInfo extends LinkRange {
  href: string;
}

export interface LinkPillState extends LinkInfo {
  anchor: HTMLAnchorElement;
}

export interface LinkEditorState {
  existing: boolean;
  href: string;
  /** マーク操作の対象範囲。 */
  range: LinkRange;
  /** Popover を開いた時点の文書。外部 value 差し替えを検出する。 */
  savedDoc: unknown;
  /** Popover を開く前の元の selection。キャンセル・適用・解除後に戻す。 */
  selection: LinkRange;
}
