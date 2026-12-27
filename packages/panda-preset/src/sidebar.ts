/**
 * サイドバー（PC 用の2カラム）を出す条件。横向きスマホは幅が広くても高さが足りないので
 * 上部バー側に切り替える。CSS の condition と JS の matchMedia が同じ判定を使うため、
 * ここを正本にする。
 *
 * 否定を MQ4 の `not` ではなくカンマ区切り（= または）で書いているのは、
 * カンマがどのブラウザでも効くため。
 */
export const sidebarMedia =
  "(min-width: 48rem) and (min-height: 521px), (min-width: 48rem) and (pointer: fine)";
