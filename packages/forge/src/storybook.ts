/**
 * 全 story 共通の a11y チェック設定。アプリと UI パッケージの両方の preview が使う。
 */
export const a11yParameters = {
  a11y: {
    // a11y はゲートとして効かせる（既定の todo では違反しても落ちない）。
    // RAC の pending ボタン告知用 live-region（role="log" の内部要素）は
    // 自分自身を aria-labelledby で参照するため axe が role-img-alt の
    // 違反と判定する（ブラウザの accname では名前が解決できることを確認済み）。
    // アプリの DOM ではないため、告知用の子要素だけを監査コンテキストから除く。
    context: {
      exclude: ["div[role='log'][aria-live='assertive'] > div[role='img']"],
    },
    test: "error",
  },
} as const;
