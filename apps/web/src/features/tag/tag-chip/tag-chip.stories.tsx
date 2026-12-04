import { TagChip } from ".";
import preview from "../../../../.storybook/preview";

const meta = preview.meta({
  component: TagChip,
  title: "Components/TagChip",
});

export const Horse = meta.story({
  args: { tag: { kind: "horse", name: "ソダシ" } },
});

export const Person = meta.story({
  args: { tag: { kind: "person", name: "武豊" } },
});

export const Theme = meta.story({
  args: { tag: { kind: "theme", name: "展開" } },
});

export const Removable = meta.story({
  args: {
    onRemove: () => {},
    tag: { kind: "horse", name: "ソダシ" },
  },
});
