import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { Race } from "@turf-notes/api-contract/schemas";
import { raceOf } from "@turf-notes/domain";
import { css } from "styled-system/css";

import { RaceBadgeLink } from ".";
import preview from "../../../../.storybook/preview";

/** 3つ組が欠けると raceOf は null を返す。story の値は固定なので、欠けたら読み込み時に落とす。 */
const raceFixture = (fields: Parameters<typeof raceOf>[0]): Race => {
  const race = raceOf(fields);

  if (race === null) {
    throw new Error("レースの3つ組が欠けている");
  }

  return race;
};

const titled = raceFixture({
  date: "2026-11-15",
  name: "エリザベス女王杯",
  number: 11,
  venue: "京都",
});

const plain = raceFixture({ date: "2026-11-15", number: 8, venue: "東京" });

const withRouter = (race: Race) => {
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/"] }),
    routeTree: createRootRoute({
      component: () => (
        // oxlint-disable-next-line panda-web/prefer-token -- Storybook decorator の表示幅
        <div className={css({ maxWidth: "900px", px: "3xl", py: "xl" })}>
          <RaceBadgeLink race={race} />
        </div>
      ),
    }),
  });

  return <RouterProvider router={router} />;
};

const meta = preview.meta({
  component: RaceBadgeLink,
  render: (args) => withRouter(args.race),
  title: "Components/RaceBadgeLink",
});

/** メモ詳細。レースページへのリンクになる。 */
export const Link = meta.story({ args: { race: titled } });

/** レース名が無ければ「東京8R」まで。 */
export const WithoutName = meta.story({ args: { race: plain } });
