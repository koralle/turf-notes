import type { Meta, StoryObj } from "@storybook/tanstack-react";

import { TagChip } from "./tag-chip";

const meta = {
  component: TagChip,
  title: "Components/TagChip",
} satisfies Meta<typeof TagChip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Horse: Story = {
  args: { tag: { kind: "horse", name: "ソダシ" } },
};

export const Person: Story = {
  args: { tag: { kind: "person", name: "武豊" } },
};

export const Theme: Story = {
  args: { tag: { kind: "theme", name: "展開" } },
};

export const Removable: Story = {
  args: {
    onRemove: () => {},
    tag: { kind: "horse", name: "ソダシ" },
  },
};
