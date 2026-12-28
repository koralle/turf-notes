/**
 * サイドバー（PC 用の2カラム）を出す条件。幅と高さだけで決め、pointer は見ない
 * （pointer はタッチ対象のサイズにだけ使う）。横向きスマホは幅が広くても
 * 高さが 32.5rem（520px）未満なので上部バー側に残す。CSS の condition と
 * JS の matchMedia が同じ判定を使うため、ここを正本にする。
 */
export const sidebarMedia = "(min-width: 48rem) and (min-height: 32.5rem)";
