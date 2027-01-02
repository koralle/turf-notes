import type { Race } from "@turf-notes/api-contract/schemas";
import { raceOf } from "@turf-notes/domain";
import { css } from "styled-system/css";

import { RaceBadge } from ".";
import preview from "../../../.storybook/preview";

/** 3つ組が欠けると raceOf は null を返す。story の値は固定なので、欠けたら読み込み時に落とす。 */
const raceFixture = (fields: Parameters<typeof raceOf>[0]): Race => {
  const race = raceOf(fields);

  if (race === null) {
    throw new Error("レースの3つ組が欠けている");
  }

  return race;
};

const meta = preview.meta({
  component: RaceBadge,
  decorators: [
    (Story) => (
      // oxlint-disable-next-line panda-ui/prefer-token -- Storybook decorator の表示幅
      <div className={css({ maxWidth: "900px", px: "3xl", py: "xl" })}>
        <Story />
      </div>
    ),
  ],
  title: "Components/RaceBadge",
});

/** 一覧の行の中。行全体がメモへのリンクなので、バッジはリンクにしない。 */
export const Badge = meta.story({
  args: {
    race: raceFixture({
      date: "2026-11-15",
      name: "エリザベス女王杯",
      number: 11,
      venue: "京都",
    }),
  },
});

/** レース名が無ければ「京都11R」まで。 */
export const WithoutName = meta.story({
  args: {
    race: raceFixture({ date: "2026-11-15", number: 8, venue: "東京" }),
  },
});
