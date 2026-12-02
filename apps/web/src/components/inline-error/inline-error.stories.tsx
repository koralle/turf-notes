import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { css } from "styled-system/css";

import { InlineError } from ".";

const meta = {
  component: InlineError,
  decorators: [
    (Story) => (
      <div className={css({ maxWidth: "420px", p: "24px" })}>
        <Story />
      </div>
    ),
  ],
  title: "Components/InlineError",
} satisfies Meta<typeof InlineError>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 保存の失敗。操作の直後に、その操作の近くへ一行で出す。 */
export const SaveFailed: Story = {
  args: {
    children: "保存に失敗しました。読み込み直してもう一度お試しください。",
  },
};

/** 入力欄ごとのエラー。`id` を入力欄の `aria-describedby` から指す。 */
export const FieldError: Story = {
  args: { children: "レース名が長すぎます。", id: "title-error" },
};
