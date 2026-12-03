import type { Meta, StoryObj } from "@storybook/tanstack-react";

import { RaceFields } from ".";

const meta = {
  component: RaceFields,
  parameters: { layout: "padded" },
  title: "Components/MemoEditor/RaceFields",
} satisfies Meta<typeof RaceFields>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {
  // 入力の変更は story では何もしない。
};

const handlers = {
  onDateChange: noop,
  onNameChange: noop,
  onNumberChange: noop,
  onVenueChange: noop,
};

/** 3つ組とレース名がそろった状態。 */
export const Filled: Story = {
  args: {
    ...handlers,
    date: "2026-11-02",
    name: "天皇賞(秋)",
    number: "11",
    venue: "東京",
  },
};

/** 何も選んでいない状態。3つそろうまでレースページはできない。 */
export const Empty: Story = {
  args: { ...handlers, date: "", name: "", number: "", venue: "" },
};
