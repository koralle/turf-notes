import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { Race } from "@turf-notes/api-contract/schemas";
import { raceOf } from "@turf-notes/domain";
import { css } from "styled-system/css";

import { RaceBadge, RaceBadgeLink } from ".";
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

const withRouter = (race: Race, link: boolean) => {
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/"] }),
    routeTree: createRootRoute({
      component: () => (
        <div className={css({ maxWidth: "900px", px: "24px", py: "16px" })}>
          {link ? <RaceBadgeLink race={race} /> : <RaceBadge race={race} />}
        </div>
      ),
    }),
  });

  return <RouterProvider router={router} />;
};

const meta = preview.meta({
  component: RaceBadge,
  render: (args) => withRouter(args.race, false),
  title: "Components/RaceBadge",
});

/** 一覧の行の中。行全体がメモへのリンクなので、バッジはリンクにしない。 */
export const Badge = meta.story({ args: { race: titled } });

/** メモ詳細。レースページへのリンクになる。 */
export const Link = meta.story({
  args: { race: titled },
  render: (args) => withRouter(args.race, true),
});

/** レース名が無ければ「東京8R」まで。 */
export const WithoutName = meta.story({
  args: { race: plain },
  render: (args) => withRouter(args.race, true),
});
