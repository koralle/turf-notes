import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { css } from "styled-system/css";

import { MobileHeader } from ".";

const meta = {
  args: { onBack: () => {}, title: "メモを編集" },
  component: MobileHeader,
  // `md` 以上では出ない（タブバーを持つ画面のためのヘッダー）。プレビューもスマホ幅にする。
  globals: { viewport: { value: "375-812" } },
  parameters: { layout: "fullscreen" },
  title: "Components/MobileHeader",
} satisfies Meta<typeof MobileHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 戻る操作とタイトルだけ。 */
export const Default: Story = {};

/** 右端の操作（保存など）を置く。 */
export const WithAction: Story = {
  args: {
    action: (
      <button
        className={css({ color: "accent", fontSize: "13.5px" })}
        type="button"
      >
        保存
      </button>
    ),
  },
};

/** 操作の代わりに状態を一行で出す。 */
export const WithNote: Story = { args: { note: "未保存" } };
