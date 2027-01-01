import type { ComponentProps } from "react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { css } from "styled-system/css";

import { SegmentedControl } from ".";
import preview from "../../../.storybook/preview";

const themeOptions = [
  { id: "light", label: "ライト" },
  { id: "dark", label: "ダーク" },
  { id: "system", label: "システム" },
];

/** 選択は親が持つので、story では useState で受けて操作できるようにする。 */
const Stateful = (props: ComponentProps<typeof SegmentedControl>) => {
  const [value, setValue] = useState(props.value);

  return <SegmentedControl {...props} onChange={setValue} value={value} />;
};

const meta = preview.meta({
  args: {
    label: "外観",
    onChange: () => {},
    options: themeOptions,
    value: "system",
  },
  component: SegmentedControl,
  decorators: [
    (Story) => (
      // oxlint-disable-next-line panda-ui/prefer-token -- Storybook decorator の表示幅
      <div className={css({ maxWidth: "360px", p: "3xl" })}>
        <Story />
      </div>
    ),
  ],
  render: (args) => <Stateful {...args} />,
  title: "Components/SegmentedControl",
});

export default meta;

/** 端末の設定に従う状態。真ん中ではなく最後が選ばれている。 */
export const SystemSelected = meta.story();

/** 押した区画に選択が移る。 */
export const SelectDark = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("radio", { name: "ダーク" }));

    await expect(canvas.getByRole("radio", { name: "ダーク" })).toBeChecked();
    await expect(
      canvas.getByRole("radio", { name: "システム" })
    ).not.toBeChecked();
  },
});
