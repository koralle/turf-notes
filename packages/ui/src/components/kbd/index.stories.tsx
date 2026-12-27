import { Kbd } from ".";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  component: Kbd,
  title: "Components/Kbd",
});

export const Key = meta.story({
  args: { children: "Enter" },
});

export const Shortcut = meta.story({
  args: { children: "⌘ K", variant: "shortcut" },
});
