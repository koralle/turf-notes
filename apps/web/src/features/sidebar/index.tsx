import { css } from "styled-system/css";

import { BrandLink } from "../../components/brand-link";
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
    {/* ロゴを押すとホームへ戻る。現在地がホームのときは、下の「ホーム」行とここの両方に
        aria-current=page が付く（視覚的な現在地の面は行だけが持つ。読み上げの重複は許容する）。
        左端は新規作成のボタンと行の面にそろえる（中のアイコンは行の内側の余白ぶん右）。 */}
    <BrandLink gap="md" size={26} />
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
