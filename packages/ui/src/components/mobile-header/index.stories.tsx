import { ChevronLeft, Search } from "lucide-react";
import { css } from "styled-system/css";

import { MobileHeader } from ".";
import preview from "../../../.storybook/preview";
import { Button } from "../button";

const backButton = (
  <Button aria-label="戻る" size="icon" variant="ghost">
    <ChevronLeft aria-hidden="true" size={21} />
  </Button>
);

const meta = preview.meta({
  args: { leading: backButton },
  component: MobileHeader,
  // `md` 以上では出ない（モバイル共通の上部バー）。プレビューもスマホ幅にする。
  globals: { viewport: { value: "375-812" } },
  parameters: { layout: "fullscreen" },
  title: "Components/MobileHeader",
});

/** BrandMark の左に戻るボタン、右には何も無い状態。 */
export const Default = meta.story();

/** 右端の操作（保存など）を置く。 */
export const WithTrailing = meta.story({
  args: {
    trailing: (
      <Button size="sm" variant="ghost">
        保存
      </Button>
    ),
  },
});

/** 右端に状態を一行で出す。 */
export const WithNote = meta.story({
  args: {
    trailing: (
      <span className={css({ color: "textTertiary", fontSize: "meta" })}>
        未保存
      </span>
    ),
  },
});

/** 左のアイコンボタンが無く、右に検索の入口だけを置く。 */
export const WithoutLeading = meta.story({
  args: {
    leading: undefined,
    trailing: (
      <Button aria-label="検索" size="icon" variant="ghost">
        <Search aria-hidden="true" size={19} />
      </Button>
    ),
  },
});

/** 既定のブランドを、画面が渡したリンクなどに差し替える。 */
export const WithBrand = meta.story({
  args: {
    brand: (
      <a className={css({ color: "textPrimary", fontWeight: "bold" })} href="/">
        Turf Notes
      </a>
    ),
  },
});
