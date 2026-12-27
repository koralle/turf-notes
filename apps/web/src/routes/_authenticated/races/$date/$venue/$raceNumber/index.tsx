import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { RaceKey } from "@turf-notes/domain";
import { raceKeyOf } from "@turf-notes/domain";
import { fullDate } from "@turf-notes/ui";

import { ReadError } from "../../../../../../components/query-fallbacks";
import { raceMemosQuery } from "../../../../../../rpc/queries";
import { RaceView } from "./-components/race-view";

export const Route = createFileRoute(
  "/_authenticated/races/$date/$venue/$raceNumber/"
)({
  loader: async ({ context, params }) => {
    const race = raceKeyOf({
      date: params.date,
      number: params.raceNumber,
      venue: params.venue,
    });

    if (race !== null) {
      await context.queryClient.query(raceMemosQuery(race));
    }
  },
  errorComponent: ReadError,
  // レース名は一覧から拾わず URL の3つ組だけで作る（取得前でも同じタイトルになる）。
  head: ({ params }) => ({
    meta: [
      {
        title: `${fullDate(params.date)} ${params.venue} ${params.raceNumber}R · Turf Notes`,
      },
    ],
  }),
  component: RacePage,
});

function RacePage() {
  const { date, venue, raceNumber } = Route.useParams();
  const race = raceKeyOf({ date, number: raceNumber, venue });

  // 3つ組が URL として不正なら、問い合わせずに空の一覧として出す。
  if (race === null) {
    return (
      <RaceView date={date} items={[]} raceNumber={raceNumber} venue={venue} />
    );
  }

  return (
    <RaceMemos date={date} race={race} raceNumber={raceNumber} venue={venue} />
  );
}

const RaceMemos = ({
  date,
  venue,
  raceNumber,
  race,
}: {
  date: string;
  venue: string;
  raceNumber: string;
  race: RaceKey;
}) => {
  const memoList = useSuspenseQuery(raceMemosQuery(race));

  return (
    <RaceView
      date={date}
      items={memoList.data.items}
      raceNumber={raceNumber}
      venue={venue}
    />
  );
};
