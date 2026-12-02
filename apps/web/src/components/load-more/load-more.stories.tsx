import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { css } from "styled-system/css";

import { LoadMore } from ".";

const meta = {
  component: LoadMore,
  decorators: [
    (Story) => (
      <div className={css({ maxWidth: "640px", px: "24px", py: "16px" })}>
        <Story />
      </div>
    ),
  ],
  title: "Components/LoadMore",
} satisfies Meta<typeof LoadMore>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 一覧の続きがあるとき。押すと次のページを取る。 */
export const Default: Story = { args: { onClick: () => {} } };
