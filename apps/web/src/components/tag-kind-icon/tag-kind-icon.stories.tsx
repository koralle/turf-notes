import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { css } from "styled-system/css";

import { TagKindIcon } from ".";

const meta = {
  component: TagKindIcon,
  decorators: [
    (Story) => (
      <div
        className={css({
          alignItems: "center",
          display: "flex",
          gap: "4px",
          p: "24px",
        })}
      >
        <Story />
      </div>
    ),
  ],
  title: "Components/TagKindIcon",
} satisfies Meta<typeof TagKindIcon>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 馬。 */
export const Horse: Story = { args: { kind: "horse" } };

/** 人（騎手・調教師）。 */
export const Person: Story = { args: { kind: "person" } };

/** 主題。 */
export const Theme: Story = { args: { kind: "theme" } };
