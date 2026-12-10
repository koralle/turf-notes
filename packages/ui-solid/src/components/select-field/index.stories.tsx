import type { ComponentProps } from "@solidjs/web";
import { createSignal } from "solid-js";
import { expect, screen, userEvent, within } from "storybook/test";
import { css } from "styled-system/css";

import { SelectField } from ".";
import preview from "../../../.storybook/preview";

const venueOptions = [
  "札幌",
  "函館",
  "福島",
  "新潟",
  "東京",
  "中山",
  "中京",
  "京都",
  "阪神",
  "小倉",
].map((venue) => ({ id: venue, label: venue }));

/** 選択は親が持つので、story では signal で受けて操作できるようにする。 */
const Stateful = (props: ComponentProps<typeof SelectField>) => {
  const [value, setValue] = createSignal(props.value);

  return (
    <SelectField
      {...props}
      onChange={(next) => {
        setValue(next);
      }}
      value={value()}
    />
  );
};

const meta = preview.meta({
  args: {
    id: "venue",
    label: "競馬場",
    onChange: () => {},
    options: venueOptions,
    placeholder: "競馬場",
    value: "",
  },
  component: SelectField,
  decorators: [
    (Story) => (
      <div class={css({ maxWidth: "240px", p: "24px" })}>
        <Story />
      </div>
    ),
  ],
  render: (args) => <Stateful {...args} />,
  title: "Components/MemoEditor/SelectField",
});

export default meta;

/** 未選択。トリガーには placeholder を出す。 */
export const Unselected = meta.story();

/** 選択済み。トリガーには placeholder ではなく選んだ値を出す。 */
export const Selected = meta.story({ args: { value: "東京" } });

/** 開くと一覧が出て、選ぶと閉じる。 */
export const Open = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button", { name: /競馬場/u }));

    // 一覧はポータルに出るので、canvas の外から引く。
    await expect(screen.getByRole("listbox")).toBeVisible();
    await expect(screen.getByRole("option", { name: "東京" })).toBeVisible();
  },
});
