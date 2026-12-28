import { BrandMark } from "@turf-notes/ui";
import { css } from "styled-system/css";

import { SearchTrigger } from "../search";
import { AccountRow } from "./account-row";
import { MainNav } from "./main-nav";
import { NewMemoLink } from "./new-memo-link";
import { RecentTags } from "./recent-tags";

const sidebar = css({
  bg: "bgSurface",
  borderInlineEndColor: "borderSubtle",
  borderInlineEndStyle: "solid",
  borderInlineEndWidth: "1px",
  display: "none",
  // 2カラムのときだけ出す。条件は preset の `sidebar` が正本。
  _sidebar: { display: "flex" },
  flex: "0 0 clamp(14rem, 18vi, 17rem)",
  flexDirection: "column",
  // flex アイテムの `min-width: auto` のままだと、省略されるはずの長いタグ名
  // （nowrap）が最小幅として効き、列が広がってしまう。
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

const productName = css({ fontSize: "ui", fontWeight: "bold" });

const searchSlot = css({ mt: "md" });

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
  <aside aria-label="ナビゲーション" className={sidebar}>
    <div className={brand}>
      <BrandMark size={26} />
      <span className={productName}>Turf Notes</span>
    </div>
    <NewMemoLink />
    <div className={searchSlot}>
      <SearchTrigger />
    </div>
    <div className={sidebarScroll}>
      <MainNav />
      <RecentTags />
    </div>
    <AccountRow />
  </aside>
);
