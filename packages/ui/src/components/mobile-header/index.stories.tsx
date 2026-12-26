import { css } from "styled-system/css";

import { MobileHeader } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  args: { onBack: () => {}, title: "メモを編集" },
  component: MobileHeader,
  // `md` 以上では出ない（タブバーを持つ画面のためのヘッダー）。プレビューもスマホ幅にする。
  globals: { viewport: { value: "375-812" } },
  parameters: { layout: "fullscreen" },
  title: "Components/MobileHeader",
});

/** 戻る操作とタイトルだけ。 */
export const Default = meta.story();

/** 右端の操作（保存など）を置く。 */
export const WithAction = meta.story({
  args: {
    action: (
      <button
        className={css({ color: "accentText", fontSize: "ui" })}
        type="button"
      >
        保存
      </button>
    ),
  },
});

/** 操作の代わりに状態を一行で出す。 */
export const WithNote = meta.story({ args: { note: "未保存" } });

/** サブ画面からも検索を開ける入口を置く。 */
export const WithSearch = meta.story({
  args: {
    search: <button type="button">検索</button>,
  },
});
