import type { ComponentProps } from "react";
import { useState } from "react";
import { expect, screen, userEvent, within } from "storybook/test";
import { css } from "styled-system/css";

import { RaceFields } from ".";
import preview from "../../../.storybook/preview";
import { raceIncompleteMessage } from "../../lib/validation";

const ids = {
  date: "race-date",
  name: "race-name",
  number: "race-number",
  venue: "race-venue",
};

const emptyValue = { date: "", name: "", number: "", venue: "" };

/** レースの値は親が持つので、story では useState で受けて操作できるようにする。 */
const Stateful = (props: ComponentProps<typeof RaceFields>) => {
  const [value, setValue] = useState(props.value);

  return (
    <RaceFields
      {...props}
      onDateChange={(date) => {
        setValue((prev) => ({ ...prev, date }));
      }}
      onNameChange={(name) => {
        setValue((prev) => ({ ...prev, name }));
      }}
      onNumberChange={(number) => {
        setValue((prev) => ({ ...prev, number }));
      }}
      onVenueChange={(venue) => {
        setValue((prev) => ({ ...prev, venue }));
      }}
      value={value}
    />
  );
};

const meta = preview.meta({
  args: {
    errors: {},
    ids,
    onDateChange: () => {},
    onNameChange: () => {},
    onNumberChange: () => {},
    onVenueChange: () => {},
    value: emptyValue,
  },
  component: RaceFields,
  decorators: [
    (Story) => (
      // oxlint-disable-next-line panda-ui/prefer-token -- Storybook decorator の表示幅
      <div className={css({ maxWidth: "320px", p: "3xl" })}>
        <Story />
      </div>
    ),
  ],
  render: (args) => <Stateful {...args} />,
  title: "Components/MemoEditor/RaceFields",
});

export default meta;

/** 4項目とも空。レース無しのメモとして保存できる（`race: null`）。 */
export const Empty = meta.story();

/** 3つ組とレース名がそろった状態。3つそろうとレースページができる。 */
export const Filled = meta.story({
  args: {
    value: {
      date: "2026-11-02",
      name: "天皇賞(秋)",
      number: "11",
      venue: "東京",
    },
  },
});

/** 一部だけ入っている状態。黙って消さず、3つ組の欠けとして止める。 */
export const Incomplete = meta.story({
  args: {
    errors: { race: raceIncompleteMessage },
    value: { ...emptyValue, date: "2026-11-02" },
  },
});

/** 実在しない開催日。セグメントには値を出せないので placeholder のまま、理由を下に出す。 */
export const InvalidDate = meta.story({
  args: {
    errors: {
      raceDate: "開催日は1900〜2100年の実在する日付を指定してください",
    },
    value: { date: "2026-02-30", name: "", number: "11", venue: "東京" },
  },
});

/** カレンダーを開いた状態。日を選ぶとセグメントにその日が入る。 */
export const WithCalendar = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole("button", { name: /カレンダーを開く/u })
    );

    // カレンダーはポータルに出るので、canvas の外から引く。
    const grid = await screen.findByRole("grid");

    await expect(grid).toBeVisible();
    await expect(within(grid).getAllByRole("button").length > 20).toBe(true);
  },
});
