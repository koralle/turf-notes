import { css } from "styled-system/css";

import { AccountRow } from "./account-row";
import { MainNav } from "./main-nav";
import { NewMemoLink } from "./new-memo-link";
import { RecentTags } from "./recent-tags";

const sidebar = css({
  bg: "bgSurface",
  borderInlineEndColor: "borderSubtle",
  borderInlineEndStyle: "solid",
  borderInlineEndWidth: "1px",
  display: { base: "none", md: "flex" },
  // 横向きスマホ（高さが足りないタッチ端末）はタブバー側に切り替える。
  // `&&` は md の display に勝つため（同じ詳細度だと条件の並び順で負ける）。
  _shortTouch: { "&&": { display: "none" } },
  flex: "0 0 244px",
  flexDirection: "column",
  // 幅は 244px で固定する。flex アイテムの `min-width: auto` のままだと、
  // 省略されるはずの長いタグ名（nowrap）が最小幅として効き、列が広がってしまう。
  minWidth: 0,
  px: "xl",
  py: "xl",
});

// ブランド。ロゴをホームへのリンクにするのが一般的だが、ルータは現在地のリンクに
// 必ず aria-current を付けるので、"/" を指す導線が2つになり「現在のページ」を
// 2 回読み上げる。ホームは下のナビが持つので、ここは装飾に留める。
// 左端は新規作成のボタンと行の面にそろえる（中のアイコンは行の内側の余白ぶん右）。
const brand = css({
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  gap: "md",
});

const mark = css({
  alignItems: "center",
  bg: "accentSolid",
  borderRadius: "8px",
  boxShadow: "card",
  color: "accentOnSolid",
  display: "flex",
  fontSize: "0.75rem",
  fontWeight: 700,
  h: "26px",
  justifyContent: "center",
  w: "26px",
});

const productName = css({ fontSize: "0.84375rem", fontWeight: 600 });

// 見出しと新規ボタンは固定し、ナビとタグだけをスクロールさせる（足元のユーザー行は常に見える）。
const sidebarScroll = css({
  flex: 1,
  marginTop: "xl",
  minHeight: 0,
  overflow: "auto",
  overscrollBehavior: "contain",
  // 細いスクロールバー。バーの出現で行の幅が詰まらないよう、溝は常に確保する。
  scrollbarGutter: "stable",
  scrollbarWidth: "thin",
});

/**
 * 画面全体のナビ。並びだけを持ち、中身は使うクエリごとに分けてある
 * （`MainNav` と `RecentTags` は同じ tagsQuery を、`AccountRow` は meQuery を読む）。
 */
export const Sidebar = () => (
  <div className={sidebar}>
    <div className={brand}>
      <span aria-hidden="true" className={mark}>
        T
      </span>
      <span className={productName}>Turf Notes</span>
    </div>
    <NewMemoLink />
    <div className={sidebarScroll}>
      <MainNav />
      <RecentTags />
    </div>
    <AccountRow />
  </div>
);
